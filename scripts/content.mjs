// Checks every guide and host profile, then rebuilds the two generated indexes.
//   node scripts/content.mjs               check all and write content/index.gen.ts + content/search.gen.json
//   node scripts/content.mjs check [ids]   check only, write nothing
import { build } from "esbuild";
import { readdir, writeFile, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const checkOnly = process.argv[2] === "check";
const only = checkOnly ? process.argv.slice(3) : [];
// Git does not keep empty folders, so a folder with no pages yet is missing in a fresh clone.
const list = (dir) => (existsSync(dir) ? readdir(dir) : []);
const ids = async (dir) => (await list(join(ROOT, "content", dir))).filter((f) => f.endsWith(".ts")).map((f) => f.slice(0, -3)).sort();
const [guideIds, hostIds] = await Promise.all([ids("guides"), ids("hosts")]);

const tmp = await mkdtemp(join(tmpdir(), "content-"));
async function load(code, name) {
  const outfile = join(tmp, `${name}.mjs`);
  await build({ stdin: { contents: code, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile, logLevel: "silent", tsconfig: join(ROOT, "tsconfig.json") });
  return import(pathToFileURL(outfile).href);
}

const problems = [];
const warnings = [];
const site = await load(`export { tools } from "./lib/catalog"; export { providers, types } from "./lib/data"; export { topics } from "./lib/topics"; export { beforeBuying, guideChecks, toolGuides } from "./lib/reading";`, "site");
const toolSet = new Set(site.tools.map((t) => t.id));
const providerSet = new Set(site.providers.map((p) => p.id));
const typeSet = new Set(site.types.map((t) => t.id));
const guideSet = new Set(guideIds), hostSet = new Set(hostIds);

async function read(dir, list) {
  const out = [];
  for (const id of list.filter((x) => !only.length || only.includes(x))) {
    try { out.push([id, (await load(`export { default } from "./content/${dir}/${id}";`, `${dir}-${id}`)).default]); }
    catch (e) { problems.push(`${dir}/${id}: does not load: ${String(e.message).split("\n").slice(0, 3).join(" ")}`); }
  }
  return out;
}
const guides = await read("guides", guideIds);
const hosts = await read("hosts", hostIds);

const BANNED = [/\bwe(?:'ve| have)? tested\b/i, /\bin our (?:experience|tests?)\b/i, /\bour (?:customers|clients|readers)\b/i, /—/, /today's (?:digital|fast)/i, /\blook no further\b/i, /\bseamless/i, /\brobust\b/i, /\bdelve\b/i, /\bgame.changer/i, /\bunlock(?:s|ing)? (?:the|your)\b/i, /\belevate your\b/i, /\bwhether you(?:'re|’re| are)\b/i, /\bcrucial\b/i, /\bit'?s worth noting\b/i, /\bREFERRALCODE\b/i];
const BAD_HEADS = /^(overview|introduction|conclusion|summary|final thoughts|key takeaways|faqs?)$/i;
const words = (s) => s.replace(/\]\([^)]*\)/g, "]").split(/\s+/).filter(Boolean).length;
const prose = (blocks) => blocks.flatMap((b) => typeof b === "string" ? [b] : b.h3 ? [b.h3] : b.list || b.steps || (b.table ? [b.table.caption || "", ...b.table.head, ...b.table.rows.flat()] : [b.tip || b.warn || b.why || ""]));
const KEYS = ["h3", "list", "steps", "table", "code", "tip", "warn", "tool"];

function common(where, x) {
  const p = (m) => problems.push(`${where}: ${m}`);
  if (x.seoTitle.length > 60) p(`seoTitle is ${x.seoTitle.length} characters (60 at most)`);
  if (x.description.length < 110 || x.description.length > 158) p(`description is ${x.description.length} characters (110 to 158)`);
  const all = [];
  for (const s of x.sections) {
    if (BAD_HEADS.test(s.h.trim())) p(`empty heading "${s.h}"`);
    if (!s.body.length) p(`section "${s.h}" has no body`);
    for (const b of s.body) {
      if (typeof b === "string") continue;
      if (!KEYS.some((k) => k in b)) p(`unknown block ${JSON.stringify(b).slice(0, 60)}`);
      if (b.tool && !toolSet.has(b.tool)) p(`no such tool "${b.tool}"`);
      if (b.table?.rows.some((r) => r.length !== b.table.head.length)) p(`table in "${s.h}" has a row with the wrong number of cells`);
    }
    all.push(s.h, ...prose(s.body));
  }
  for (const [q, a] of x.faq) all.push(q, a);
  const heads = x.sections.map((s) => s.h.toLowerCase());
  if (new Set(heads).size !== heads.length) p("two sections share a heading");
  if (!x.sources.length) p("no sources");
  for (const s of x.sources) if (!/^https:\/\//.test(s.url)) p(`source is not https: ${s.url}`);
  const text = [...all, x.description, x.title || "", x.answer || x.verdict, ...(x.priceNote ? [x.priceNote] : []), ...(x.goodFor || []), ...(x.notFor || []), ...(x.facts || []).map((f) => f.value)];
  for (const t of text) {
    for (const re of BANNED) if (re.test(t)) p(`banned wording ${re} in: ${t.slice(0, 90)}`);
    for (const [, href] of t.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)) {
      if (/^https?:\/\//.test(href)) continue;
      const [, kind, id] = href.split("#")[0].split("/");
      const ok = { tools: () => !id || toolSet.has(id), guides: () => !id || guideSet.has(id), hosts: () => !id || hostSet.has(id), providers: () => !id || typeSet.has(id) }[kind];
      if (!ok) p(`link goes nowhere: ${href}`);
      else if (!ok()) (only.length && (kind === "guides" || kind === "hosts") ? warnings : problems).push(`${where}: link to a missing page: ${href}`);
    }
  }
  return words(text.join(" "));
}
const missing = (where, kind, id) => (only.length ? warnings : problems).push(`${where}: no such ${kind} "${id}"`);

const counts = [];
for (const [id, g] of guides) {
  const where = `guides/${id}`;
  if (g.id !== id) problems.push(`${where}: id is "${g.id}"`);
  const n = common(where, g);
  counts.push([where, n]);
  if (n < 500) problems.push(`${where}: only ${n} words; too thin`);
  const a = words(g.answer);
  if (a < 30 || a > 85) problems.push(`${where}: answer is ${a} words (35 to 75)`);
  for (const t of g.tools) if (!toolSet.has(t)) problems.push(`${where}: no such tool "${t}"`);
  for (const r of g.related) if (!guideSet.has(r)) missing(where, "guide", r);
  for (const h of g.hosts || []) if (!providerSet.has(h)) problems.push(`${where}: no such host "${h}"`);
}
for (const [id, h] of hosts) {
  const where = `hosts/${id}`;
  if (h.id !== id) problems.push(`${where}: id is "${h.id}"`);
  if (!providerSet.has(id)) problems.push(`${where}: not in lib/data.ts`);
  counts.push([where, common(where, h)]);
  for (const r of h.related) if (!guideSet.has(r)) missing(where, "guide", r);
  for (const a of h.alternatives) if (!providerSet.has(a.id)) problems.push(`${where}: no such host "${a.id}"`);
}
for (const key of ["seoTitle", "description"]) {
  const seen = new Map();
  for (const [id, x] of [...guides, ...hosts]) { if (seen.has(x[key])) problems.push(`${id} and ${seen.get(x[key])} share a ${key}`); seen.set(x[key], id); }
}

// Links. The rules are in content/README.md under "Links".
const linksIn = (x) => new Set([...JSON.stringify(x).matchAll(/\]\(\/guides\/([a-z0-9-]+)/g)].map((m) => m[1]).filter((id) => id !== x.id));
const MIN_LINKS = 3;
const incoming = new Map(guideIds.map((id) => [id, 0]));
for (const [id, g] of guides) {
  const out = linksIn(g), main = site.topics.find((t) => t.id === g.topic)?.main;
  for (const to of out) incoming.set(to, (incoming.get(to) || 0) + 1);
  if (out.size < MIN_LINKS) problems.push(`guides/${id}: its text links to ${out.size} other guides (${MIN_LINKS} at least)`);
  if (main && main !== id && !out.has(main)) problems.push(`guides/${id}: its text doesn't link to the main guide of its topic, "${main}"`);
  if (["buying", "compare", "vps"].includes(g.topic) && !JSON.stringify(g).includes("](/providers")) problems.push(`guides/${id}: about buying, but its text doesn't link to a /providers page`);
}
// Other guides have to be loaded to count these, so a check of a few guides skips it.
if (!only.length) for (const [id, n] of incoming) if (guideSet.has(id) && n < MIN_LINKS) problems.push(`guides/${id}: linked from the text of ${n} other guides (${MIN_LINKS} at least)`);
if (guideIds.length) for (const [name, table, known] of [["beforeBuying", site.beforeBuying, typeSet], ["toolGuides", site.toolGuides, toolSet]]) for (const [key, list] of Object.entries(table)) {
  if (key && !known.has(key)) problems.push(`lib/reading.ts: ${name} has an unknown key "${key}"`);
  for (const id of list) if (!guideSet.has(id)) problems.push(`lib/reading.ts: ${name}["${key}"]: no such guide "${id}"`);
}
// The checker in the middle of each guide.
for (const [id, g] of guides) {
  const c = site.guideChecks[id], bad = (m) => problems.push(`lib/reading.ts: guideChecks["${id}"]: ${m}`);
  if (!c) { bad("missing"); continue; }
  if (!site.tools.some((t) => t.id === c.tool && t.run !== "guide")) bad(`"${c.tool}" is not a tool that runs here`);
  if (!(c.after > 0 && c.after < g.sections.length)) bad(`after is ${c.after}, but the guide has ${g.sections.length} sections`);
  if (!c.text) bad("has no text");
  for (const re of BANNED) if (re.test(c.text)) bad(`banned wording ${re}`);
}
for (const id of Object.keys(site.guideChecks)) if (!guideSet.has(id)) problems.push(`lib/reading.ts: guideChecks has an unknown guide "${id}"`);
for (const t of site.types) if (!site.beforeBuying[t.id]) problems.push(`lib/reading.ts: beforeBuying has no entry for "${t.id}"`);

await rm(tmp, { recursive: true, force: true });
if (only.length) for (const id of only) if (!guideSet.has(id) && !hostSet.has(id)) problems.push(`${id}: file not found`);
if (checkOnly) for (const [w, n] of counts) console.log(`${w}: ${n} words`);
for (const w of warnings) console.log(`note: ${w}`);
if (problems.length) { console.error(problems.map((p) => `x ${p}`).join("\n")); process.exit(1); }
console.log(`OK: ${guides.length} guides, ${hosts.length} hosts, ${counts.reduce((n, [, c]) => n + c, 0)} words.`);
if (!checkOnly) {
  const name = (p, id) => p + id.replace(/[^a-z0-9]/g, "_");
  await writeFile(join(ROOT, "content", "index.gen.ts"), [
    "// Generated by scripts/content.mjs. Do not edit. Server only: importing this in a client component ships every guide to the browser.",
    'import type { Guide, Host } from "./types";',
    ...guideIds.map((id) => `import ${name("g_", id)} from "./guides/${id}";`),
    ...hostIds.map((id) => `import ${name("h_", id)} from "./hosts/${id}";`),
    "",
    `export const guides: Guide[] = [${guideIds.map((id) => name("g_", id)).join(", ")}];`,
    `export const hosts: Host[] = [${hostIds.map((id) => name("h_", id)).join(", ")}];`,
    "",
  ].join("\n"));
  await writeFile(join(ROOT, "content", "search.gen.json"), `${JSON.stringify({
    guides: guides.map(([, g]) => ({ id: g.id, title: g.title, summary: g.description, topic: g.topic, tags: `${g.tags} ${g.question}`.toLowerCase() })),
    hosts: hosts.map(([id]) => id),
  })}\n`);
}
