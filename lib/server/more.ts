// Checks people often skip until something breaks.
import { connect, isIP } from "node:net";
import { UserError, result, rows, table, checks, list, worst, type CheckInput } from "../result";
import { cleanDomain, cleanUrl, query, get, resolvePublic, explain, inBatches } from "./net";
import { registration, registrable } from "./domain";
import { tags, rel, abs } from "./web";
import type { Handlers } from "./types";

/* ---------- SPF: the 10-lookup limit ---------- */
async function spfLookups(start: string) {
  const used: string[][] = [], problems: string[] = [];
  let count = 0, queries = 0;
  async function walk(name: string, path: string[]): Promise<void> {
    if (path.includes(name)) { problems.push(`${name} includes itself in a loop`); return; }
    if (++queries > 25) return;
    const records = (await query(name, "TXT")).filter((t) => /^v=spf1(\s|$)/i.test(t));
    if (records.length !== 1) {
      if (path.length) problems.push(records.length ? `${name} has ${records.length} SPF records` : `${name} has no SPF record`);
      else throw new UserError(records.length ? `${name} has ${records.length} SPF records. There must be exactly one.` : `${name} has no SPF record.`);
      return;
    }
    const terms = records[0].split(/\s+/).slice(1);
    const hasAll = terms.some((t) => /^[+?~-]?all$/i.test(t));
    for (const raw of terms) {
      const term = raw.replace(/^[+?~-]/, "");
      const include = term.match(/^include:(.+)$/i)?.[1];
      // redirect= is ignored when the record also has "all".
      const redirect = hasAll ? undefined : term.match(/^redirect=(.+)$/i)?.[1];
      if (!include && !redirect && !/^(a|mx|ptr)([:/]|$)|^exists:/i.test(term)) continue;
      count++;
      used.push([term, name]);
      const next = (include || redirect)?.toLowerCase().replace(/\.$/, "");
      // Names containing %{…} depend on the sender, so they can't be followed.
      if (next && !next.includes("%")) await walk(next, [...path, name]);
    }
  }
  await walk(start, []);
  return { count, used, problems, cut: queries > 25 };
}

/* ---------- lookalike names ---------- */
const NEAR: Record<string, string> = { a: "sq", b: "vn", c: "xv", d: "sf", e: "wr", f: "dg", g: "fh", h: "gj", i: "uo", j: "hk", k: "jl", l: "ko", m: "n", n: "mb", o: "ip", p: "o", q: "wa", r: "et", s: "ad", t: "ry", u: "yi", v: "cb", w: "qe", x: "zc", y: "tu", z: "x" };
const SWAPS: [string, string][] = [["o", "0"], ["l", "1"], ["i", "l"], ["l", "i"], ["m", "rn"], ["rn", "m"], ["w", "vv"], ["e", "3"]];
function variants(domain: string) {
  const [label, ...restParts] = domain.split(".");
  const suffix = restParts.join(".");
  const names = new Set<string>();
  const add = (l: string, s = suffix) => { if (/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(l) && `${l}.${s}` !== domain) names.add(`${l}.${s}`); };
  // Each kind of mistake gets its own list; they take turns so none crowds out the rest.
  const groups: (() => void)[][] = [
    ["com", "net", "org", "co", "in", "co.in", "info", "online", "shop", "xyz"].map((s) => () => add(label, s)),
    SWAPS.filter(([a]) => label.includes(a)).map(([a, b]) => () => add(label.replace(a, b))),
    [...label].map((_, i) => () => add(label.slice(0, i) + label.slice(i + 1))),
    [...label].map((c, i) => () => add(label.slice(0, i) + c + label.slice(i))),
    [...label].slice(1).map((c, i) => () => add(label.slice(0, i) + c + label[i] + label.slice(i + 2))),
    [...label].map((c, i) => () => NEAR[c] && add(label.slice(0, i) + NEAR[c][0] + label.slice(i + 1))),
    ["login", "support", "online", "official"].map((w) => () => add(`${label}-${w}`)),
  ];
  for (let i = 0; names.size < 36 && groups.some((g) => g[i]); i++) for (const g of groups) if (names.size < 36) g[i]?.();
  return [...names];
}

/* ---------- asking a nameserver directly (DNS over TCP) ---------- */
function askSoa(address: string, name: string): Promise<{ authoritative: boolean; serial?: number }> {
  const labels = name.split(".").flatMap((l) => [l.length, ...Buffer.from(l, "ascii")]);
  const body = Buffer.from([0x48, 0x4b, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, ...labels, 0, 0, 6, 0, 1]);
  const packet = Buffer.concat([Buffer.from([body.length >> 8, body.length & 255]), body]);
  return new Promise((resolve, reject) => {
    const s = connect({ host: address, port: 53 });
    let data: Buffer = Buffer.alloc(0), settled = false;
    const finish = (value?: { authoritative: boolean; serial?: number }) => {
      if (settled) return;
      settled = true; clearTimeout(timer); s.destroy();
      if (value) resolve(value); else reject(new Error("no answer"));
    };
    const timer = setTimeout(() => finish(), 5000);
    s.on("connect", () => s.write(packet));
    s.on("error", () => finish());
    s.on("close", () => finish());
    s.on("data", (chunk) => {
      data = Buffer.concat([data, chunk as Buffer]);
      if (data.length > 5000) return finish();
      if (data.length < 2 || data.length < data.readUInt16BE(0) + 2) return;
      try {
        const m = data.subarray(2);
        // Names are a run of labels, optionally ending in a two-byte pointer.
        const skip = (at: number) => { while (m[at] && (m[at] & 0xc0) !== 0xc0) at += m[at] + 1; return at + (m[at] ? 2 : 1); };
        const authoritative = (m[2] & 0x04) !== 0 && (m[3] & 0x0f) === 0;
        let at = 12;
        for (let q = 0; q < m.readUInt16BE(4); q++) at = skip(at) + 4;
        for (let a = 0; a < m.readUInt16BE(6); a++) {
          at = skip(at);
          const type = m.readUInt16BE(at), length = m.readUInt16BE(at + 8);
          at += 10;
          if (type === 6) return finish({ authoritative, serial: m.readUInt32BE(skip(skip(at))) });
          at += length;
        }
        finish({ authoritative: false });
      } catch { finish(); }
    });
  });
}

export const moreTools: Handlers = {
  "domain-lock": async ({ domain }) => {
    const r = await registration(domain);
    if (!r.found) return result("info", `No registration record was found for ${r.domain}.`);
    const raw = r.status.length ? r.status : [...(r.raw || "").matchAll(/^\s*(?:domain )?status:\s*(\S+)/gim)].map((m) => m[1]);
    const flat = raw.map((s) => s.toLowerCase().replace(/https?:\S+/g, "").replace(/[^a-z]/g, ""));
    const has = (re: RegExp) => flat.some((s) => re.test(s));
    if (!flat.length) return result("info", `The registry for ${r.domain} doesn't publish lock status. Check in your registrar's account.`, rows([["Registrar", r.registrar]]));
    const transfer = has(/transferprohibited/), held = has(/(client|server)hold/), leaving = has(/pendingdelete|redemption/);
    const list_: CheckInput[] = [
      [transfer ? true : false, transfer ? "Transfer lock is on" : "Transfer lock is off", transfer ? "" : "Turn on “domain lock” or “transfer lock” in your registrar's account."],
      [has(/deleteprohibited/) ? true : "warn", has(/deleteprohibited/) ? "Protected against deletion" : "No deletion lock"],
      [has(/updateprohibited/) ? true : "warn", has(/updateprohibited/) ? "Protected against changes" : "No change lock"],
      held ? [false, "The domain is on hold, so it may not work"] : null,
      leaving ? [false, "The domain is expired or about to be deleted"] : null,
    ];
    const status = !transfer || held || leaving ? "bad" : "good";
    return result(status, held || leaving ? `${r.domain} has a serious status problem.` : transfer ? `${r.domain} is locked against transfer.` : `${r.domain} is not locked against transfer.`, checks(list_), rows([["Registrar", r.registrar], ["Status codes", raw.join(", ")]]));
  },

  "spf-lookups": async ({ domain }) => {
    const name = cleanDomain(domain);
    const { count, used, problems, cut } = await spfLookups(name);
    const over = count > 10 || cut;
    const status = over || problems.length ? "bad" : count >= 8 ? "warn" : "good";
    return result(status, over ? `SPF needs ${cut ? "more than " : ""}${count} DNS lookups. The limit is 10, so mail can fail SPF.` : problems.length ? "SPF has a problem that can make it fail." : `SPF needs ${count} of the 10 DNS lookups allowed.`,
      list(problems, "Problems"), table(["Part that costs a lookup", "Found in"], used, "Lookups"));
  },

  lookalike: async ({ domain }) => {
    const name = registrable(cleanDomain(domain));
    let unchecked = 0;
    const found = (await inBatches(variants(name), 6, async (v) => {
      try {
        const ns = await query(v, "NS");
        return ns.length ? { v, ns } : null;
      } catch { unchecked++; return null; }
    })).filter((x): x is { v: string; ns: string[] } => x !== null);
    const mail = await inBatches(found.slice(0, 12), 4, (f) => query(f.v, "MX").then((r) => (r.some((x) => x.split(" ")[1]) ? "Yes" : "No"), () => "?"));
    const total = variants(name).length;
    return result(found.length ? "warn" : "good", found.length ? `${found.length} of ${total} lookalikes of ${name} are registered. Some may be yours or unrelated businesses.` : `None of the ${total} lookalikes tried for ${name} are registered.`,
      table(["Lookalike name", "Can receive mail", "Nameserver"], found.map((f, i) => [f.v, mail[i] ?? "Not checked", f.ns[0]])),
      rows([["How to read this", "Registered doesn't mean harmful. Don't visit an unknown one."], ["Couldn't check", unchecked || undefined]]));
  },

  "ns-health": async ({ domain }) => {
    const name = cleanDomain(domain);
    const ns = (await query(name, "NS")).map((n) => n.toLowerCase());
    if (!ns.length) throw new UserError(`${name} has no nameservers of its own. Enter the main domain, such as example.com.`);
    const results = await inBatches(ns.slice(0, 6), 3, async (host) => {
      try {
        const ips = await resolvePublic(host);
        const ip = ips.find((a) => isIP(a) === 4) ?? ips[0];
        try { return { host, ip, ...(await askSoa(ip, name)), state: "answered" }; }
        catch { return { host, ip, state: "unreachable" }; }
      } catch (e) { return { host, ip: "", state: "unresolved", why: explain(e) }; }
    });
    const answered = results.filter((r) => r.state === "answered") as { host: string; ip: string; authoritative: boolean; serial?: number }[];
    const serials = new Set(answered.filter((r) => r.serial !== undefined).map((r) => r.serial));
    const list_: CheckInput[] = [
      [ns.length > 1 ? true : false, ns.length > 1 ? `${ns.length} nameservers listed` : "Only one nameserver: if it fails, the domain stops working"],
      ...results.map((r): CheckInput => r.state === "unresolved" ? [false, `${r.host} has no usable address`] : r.state === "unreachable" ? ["warn", `${r.host} couldn't be reached from here`, "It may be down, or block this kind of test."] : (r as { authoritative?: boolean }).authoritative ? [true, `${r.host} answers for the domain`] : [false, `${r.host} does not answer for the domain`]),
      serials.size > 1 ? ["warn", "Nameservers report different version numbers", "A change may still be spreading. With two DNS companies this can be normal."] : serials.size === 1 && answered.length > 1 ? [true, "Nameservers hold the same version"] : null,
    ];
    const status = !answered.length && results.every((r) => r.state === "unreachable") ? "info" : worst(list_);
    return result(status, status === "info" ? "The nameservers couldn't be contacted directly from here, so their health is unknown." : status === "good" ? `All nameservers for ${name} are healthy.` : `Some nameserver checks for ${name} need attention.`,
      checks(list_), table(["Nameserver", "Address", "Version (serial)"], results.map((r) => [r.host, r.ip || "-", (r as { serial?: number }).serial ?? "-"])));
  },

  "redirect-consistency": async ({ domain }) => {
    const name = cleanDomain(domain);
    const bare = name.replace(/^www\./, "");
    const hosts = bare === registrable(bare) ? [bare, `www.${bare}`] : [name];
    const tried = await inBatches(hosts.flatMap((h) => [`http://${h}/`, `https://${h}/`]), 2, async (start) => {
      try {
        const r = await get(start, { maxBytes: 0 });
        return { start, end: r.url, status: r.status, hops: r.chain.length - 1 };
      } catch (e) { return { start, end: "", status: 0, hops: 0, why: explain(e) }; }
    });
    const ok = tried.filter((t) => t.status && t.status < 400);
    if (!ok.length) throw new UserError(tried[0].why || `None of the addresses for ${bare} loaded.`);
    const ends = new Set(ok.map((t) => new URL(t.end).origin));
    const list_: CheckInput[] = [
      [ok.length === tried.length ? true : false, ok.length === tried.length ? "Every form of the address loads" : `${tried.length - ok.length} form${tried.length - ok.length === 1 ? "" : "s"} of the address fail`],
      [ends.size === 1 ? true : false, ends.size === 1 ? `All end at ${[...ends][0]}` : `They end at ${ends.size} different addresses`, ends.size === 1 ? "" : "Pick one address and redirect the others to it."],
      [ok.every((t) => t.end.startsWith("https:")) ? true : false, ok.every((t) => t.end.startsWith("https:")) ? "All end on the secure version" : "Some stay on the insecure version"],
      ok.some((t) => t.hops > 1) ? ["warn", "Some take more than one redirect"] : null,
    ];
    const status = worst(list_);
    return result(status, status === "good" ? "All forms of the address lead to one place." : "The address forms don't all behave the same.", checks(list_),
      table(["You type", "You end at", "Redirects", "Result"], tried.map((t) => [t.start, t.end || "-", t.status ? t.hops : "-", t.status || t.why])));
  },

  "cache-check": async ({ url }) => {
    const main = await get(url);
    if (main.status >= 400) throw new UserError(`The page answered with error ${main.status}, so it couldn't be checked.`);
    const found = new Set<string>();
    const add = (href?: string) => { const a = href ? abs(href, main.url) : ""; if (/^https?:/.test(a)) found.add(a); };
    rel(main.text, "stylesheet").slice(0, 3).forEach((t) => add(t.href));
    tags(main.text, "script").filter((t) => t.src).slice(0, 3).forEach((t) => add(t.src));
    tags(main.text, "img").filter((t) => t.src).slice(0, 3).forEach((t) => add(t.src));
    const textual = (type: string) => /text|javascript|json|xml|svg/i.test(type);
    const files = (await inBatches([...found], 3, async (a) => {
      try {
        const r = await get(a, { maxBytes: 0, timeout: 8000, redirects: 3, encoded: true });
        if (r.status >= 400) return null;
        const control = r.headers.get("cache-control") || "";
        const age = Number(control.match(/(?:^|[,\s])max-age=(\d+)/i)?.[1] ?? (r.headers.get("expires") ? Math.max(0, (+new Date(r.headers.get("expires")!) - Date.now()) / 1000) : 0)) || 0;
        const type = r.headers.get("content-type") || "";
        return { a, encoding: r.headers.get("content-encoding") || "", textual: textual(type), age: /no-store|no-cache/i.test(control) ? 0 : age };
      } catch { return null; }
    })).filter((f) => f !== null);
    const pageEncoding = (await get(main.url, { maxBytes: 0, encoded: true })).headers.get("content-encoding");
    const plain = files.filter((f) => f.textual && !f.encoding), short = files.filter((f) => f.age < 86400);
    const list_: CheckInput[] = [
      [pageEncoding ? true : "warn", pageEncoding ? `The page is compressed (${pageEncoding})` : "No compression seen on the page"],
      files.some((f) => f.textual) ? [plain.length ? "warn" : true, plain.length ? `${plain.length} text file${plain.length === 1 ? " is" : "s are"} sent uncompressed` : "Text files are compressed"] : null,
      files.length ? [short.length ? "warn" : true, short.length ? `${short.length} of ${files.length} files are kept for less than a day` : "Files are kept by the browser for a day or more"] : null,
    ];
    const status = worst(list_);
    const span = (s: number) => (s >= 86400 ? `${Math.round(s / 86400)} day${Math.round(s / 86400) === 1 ? "" : "s"}` : s >= 3600 ? `${Math.round(s / 3600)} hours` : s ? `${Math.round(s)} seconds` : "Not kept");
    return result(status, status === "good" ? "Compression and browser caching look good." : "Compression or caching could be improved.", checks(list_),
      table(["File", "Compression", "Browser keeps it"], files.map((f) => [f.a, f.encoding || (f.textual ? "None" : "Not needed"), span(f.age)]), `${files.length} files sampled`));
  },

  "soft-404": async ({ url }) => {
    const missing = `${cleanUrl(url).origin}/hostingkit-missing-${crypto.randomUUID().slice(0, 12)}`;
    const r = await get(missing, { maxBytes: 200_000 });
    const info = rows([["Address tried", missing], ["Answer", `${r.status} ${r.statusText}`], ["Ended at", r.url], ["Redirects", r.chain.length - 1]]);
    if (r.status === 404 || r.status === 410) return result("good", `Missing pages correctly answer ${r.status}.`, info);
    if (r.status < 300) {
      const home = r.chain.length > 1 && new URL(r.url).pathname === "/";
      return result("bad", home ? "Missing pages are sent to the home page with a success code. Search engines treat this as an error." : "A page that doesn't exist answers with success (a “soft 404”).", info);
    }
    return result("warn", `The site answered ${r.status}, so how it treats missing pages is unclear.`, info);
  },
};
