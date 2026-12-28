// Checks lib/advice.ts: every fault a tool can report has a fix, and fixes only name tools and guides that exist.
import { build } from "esbuild";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const tmp = await mkdtemp(join(tmpdir(), "advice-"));
const outfile = join(tmp, "m.mjs");
await build({ stdin: { contents: `export { adviceFor, rules } from "./lib/advice"; export { tools } from "./lib/catalog";`, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile, logLevel: "silent", tsconfig: join(ROOT, "tsconfig.json") });
const { adviceFor, rules, tools } = await import(pathToFileURL(outfile).href);
await rm(tmp, { recursive: true, force: true });
const toolIds = new Set(tools.map((t) => t.id)), guideIds = new Set((await readdir(join(ROOT, "content/guides"))).map((f) => f.slice(0, -3)));

// Labels are read from the source, with values like ${count} replaced by a sample.
const files = ["server/doctor", "server/domain", "server/lookups", "server/mail", "server/more", "server/network", "server/seo", "server/web", "server/records", "local", "packs/hosting", "packs/calc", "packs/dev", "packs/mail", "packs/security", "packs/seo", "packs/social", "packs/text"];
const SAMPLE = [[/status/, "500"], [/^other$/, "www.example.com"], [/toUpperCase/, "SPF"], [/truncated|index \?/, ""], [/locs\.length/, "0"], [/./, "5"]];
const sample = (t) => t.replace(/\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, (m) => (/sitemaps/.test(m) ? "pages" : SAMPLE.find(([re]) => re.test(m.slice(2, -1)))[1]));
// Not faults of their own: every missing header has its own line, and "warn" is a status, not a label.
// The last three show their answer in the result itself.
const SKIP = /protections are set|^(?:warn|bad)$|approximate preview|suggestion|Unusual characters/;
const LIT = '(`[^`]*`|"[^"]*")', found = new Map();
for (const f of files) {
  let tool = "";
  for (const line of (await readFile(join(ROOT, `lib/${f}.ts`), "utf8")).split(/\r?\n/)) {
    tool = line.match(/^  "?([a-z0-9-]+)"?: (?:async )?\(/)?.[1] ?? line.match(/^\s*(?:tool|t|[a-z]+)\((?:"[a-z]+", )?"([a-z0-9-]+)", (?:"|\[)/)?.[1] ?? tool;
    const texts = [];
    for (const m of line.matchAll(new RegExp(`(?:\\[|: |\\()(?:false|"warn"), ${LIT}`, "g"))) texts.push(m[1]); // a fault written out
    for (const m of line.matchAll(new RegExp(`true : (?:false|"warn"), [\\w.\`" =\\[\\]&!]{1,60}\\? ${LIT} : ${LIT}`, "g"))) texts.push(m[2]); // passed : fault
    for (const m of line.matchAll(new RegExp(`return result\\("(?:bad|warn)", ${LIT}`, "g"))) if (!line.includes("checks(")) texts.push(m[1]);
    // A result that is good or not, with one text for each. Which is which varies, so one of the two needs a fix.
    const pair = !line.includes("checks(") && line.match(new RegExp(`result\\([^,]*"(?:bad|warn)"[^,]*, [^,"\`]*\\? ${LIT} : ${LIT}`));
    if (pair) { const two = [pair[1], pair[2]].map((x) => sample(x.slice(1, -1))); if (!SKIP.test(two)) found.set(`${tool}|${two}`, [tool, two[0], two[1]]); }
    for (const t of texts) { const label = sample(t.slice(1, -1)); if (!SKIP.test(label)) found.set(`${tool}|${label}`, [tool, label]); }
  }
}
const problems = [];
// Shared email and block list checks sit outside any one tool, so any tool may cover them.
for (const [tool, label, or] of found.values()) if (!(toolIds.has(tool) ? [tool] : [...toolIds]).some((id) => adviceFor(id, label) || (or && adviceFor(id, or)))) problems.push(`${tool || "shared"}: no fix for "${label}"${or ? ` or "${or}"` : ""}`);

// Every rule must build, and point at pages that exist.
const inspect = (fix, at) => {
  if (!fix.why || !(fix.steps || fix.options)?.length) problems.push(`${at}: needs why, and steps or options`);
  if (fix.guide && !guideIds.has(fix.guide)) problems.push(`${at}: no such guide "${fix.guide}"`);
  if (fix.tool && !toolIds.has(fix.tool)) problems.push(`${at}: no such tool "${fix.tool}"`);
  if (/\u2014|undefined|\[object/.test(JSON.stringify(fix))) problems.push(`${at}: em dash or a missing value in the text`);
};
for (const [ids, re, make] of rules) {
  for (const id of ids?.split(" ") ?? []) if (!toolIds.has(id)) problems.push(`rule ${re}: no such tool "${id}"`);
  for (const setup of [{}, { server: "nginx" }, { server: "Apache", app: "WordPress" }, { cdn: "Cloudflare" }, { app: "Shopify" }])
    for (const all of [[], ["insecure version", "opens as a separate site"]]) inspect(make({ tool: ids?.split(" ")[0] ?? "spf", domain: "example.com", bare: "example.com", www: true, host: "@", setup, label: "Port 25", detail: "", all, m: ["", "500"] }), `rule ${re}`);
}
if (problems.length) { console.error([...new Set(problems)].map((p) => `x ${p}`).join("\n")); process.exit(1); }
console.log(`OK: ${rules.length} fixes cover ${found.size} faults.`);
