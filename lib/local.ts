// Tools that run entirely in the visitor's browser.
import { result, rows, table, checks, list, pre, links, worst, UserError, type CheckInput, type Result } from "./result";
import { types } from "./data";
import { packLocal } from "./packs";

type Input = Record<string, string>;
const need = (v: string | undefined, what = "some text") => {
  if (!v || !v.trim()) throw new UserError(`Enter ${what} first.`);
  return v;
};
const num = (v: string, name: string, min = 0) => {
  const n = Number(v);
  if (v.trim() === "" || !Number.isFinite(n) || n < min) throw new UserError(`Enter ${name} as a number of ${min} or more.`);
  return n;
};
const nice = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: n < 10 ? 2 : 0 });

/* ---------- text ---------- */
const wordsOf = (t: string) => t.match(/[\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*/gu) || [];
const sentencesOf = (t: string) => t.split(/(?<=[.!?।])\s+|\n+/).map((s) => s.trim()).filter((s) => wordsOf(s).length);
const STOP = new Set("a an and are as at be been but by can did do does for from had has have he her his i if in into is it its just me more my no not of on or our she so some than that the their them then there these they this to up was we were what when which who will with would you your".split(" "));
function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  return w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g)?.length || 1;
}

/* ---------- passwords ---------- */
const COMMON = /^(password|passw0rd|qwerty|letmein|welcome|admin|iloveyou|monkey|dragon|abc123|123456789?0?|111111|sunshine|football|india)[0-9!@#$%^&*.]*$/i;
function strength(pw: string) {
  const pool = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(pw) ? 33 : 0);
  let bits = pw.length * Math.log2(pool || 1);
  const problems: string[] = [];
  if (COMMON.test(pw)) { bits = Math.min(bits, 10); problems.push("It is a very common password"); }
  if (/(.)\1{2,}/.test(pw)) { bits *= 0.75; problems.push("It repeats a character several times"); }
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|zxcv)/i.test(pw)) { bits *= 0.75; problems.push("It contains a keyboard or number sequence"); }
  if (/(19|20)\d\d/.test(pw)) { bits *= 0.9; problems.push("It contains what looks like a year"); }
  if (new Set(pw).size <= 3) { bits = Math.min(bits, 15); problems.push("It uses very few different characters"); }
  return { bits, problems };
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const digest = async (algo: string, text: string) => hex(await crypto.subtle.digest(algo, new TextEncoder().encode(text)));

export function md5(text: string) {
  const bytes = new TextEncoder().encode(text);
  const len = (((bytes.length + 8) >> 6) + 1) * 16;
  const m = new Int32Array(len);
  bytes.forEach((b, i) => (m[i >> 2] |= b << ((i % 4) * 8)));
  m[bytes.length >> 2] |= 0x80 << ((bytes.length % 4) * 8);
  m[len - 2] = bytes.length * 8;
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let o = 0; o < len; o += 16) {
    let [a, b, c, d] = h;
    for (let i = 0; i < 64; i++) {
      const r = i >> 4;
      const f = r === 0 ? (b & c) | (~b & d) : r === 1 ? (d & b) | (~d & c) : r === 2 ? b ^ c ^ d : c ^ (b | ~d);
      const g = r === 0 ? i : r === 1 ? (5 * i + 1) % 16 : r === 2 ? (3 * i + 5) % 16 : (7 * i) % 16;
      const s = S[r * 4 + (i % 4)];
      const x = (a + f + K[i] + m[o + g]) | 0;
      [a, d, c, b] = [d, c, b, (b + ((x << s) | (x >>> (32 - s)))) | 0];
    }
    [a, b, c, d].forEach((v, i) => (h[i] = (h[i] + v) | 0));
  }
  return h.map((v) => [0, 8, 16, 24].map((s) => ((v >>> s) & 255).toString(16).padStart(2, "0")).join("")).join("");
}

/* ---------- cron ---------- */
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
function cronField(spec: string, min: number, max: number, names: string[] = []) {
  const value = (s: string) => {
    const i = names.indexOf(s.toLowerCase());
    const n = i >= 0 ? i + min : /^\d+$/.test(s) ? Number(s) : NaN;
    if (!(n >= min && n <= max)) throw new UserError(`“${s}” isn't allowed here (${min} to ${max}).`);
    return n;
  };
  const out = new Set<number>();
  for (const part of spec.split(",")) {
    const m = part.match(/^(\*|[a-z0-9]+(?:-[a-z0-9]+)?)(?:\/(\d+))?$/i);
    if (!m) throw new UserError(`“${part}” isn't a valid cron value.`);
    const step = m[2] ? Number(m[2]) : 1;
    if (!step) throw new UserError("A step can't be 0.");
    const [a, b] = m[1] === "*" ? [min, max] : m[1].split("-").map(value);
    const end = b ?? (m[2] ? max : a);
    if (end < a) throw new UserError(`The range ${part} goes backwards.`);
    for (let i = a; i <= end; i += step) out.add(i);
  }
  return out;
}
export function cronNext(expr: string, from = new Date(), count = 5) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) throw new UserError("Use five fields: minute hour day-of-month month weekday.");
  const minute = cronField(parts[0], 0, 59), hour = cronField(parts[1], 0, 23), dom = cronField(parts[2], 1, 31), month = cronField(parts[3], 1, 12, MONTHS);
  const dow = cronField(parts[4], 0, 7, DAYS);
  if (dow.has(7)) dow.add(0);
  const next: Date[] = [];
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 366 * 9 && next.length < count; i++, day.setDate(day.getDate() + 1)) {
    if (!month.has(day.getMonth() + 1)) continue;
    const d = dom.has(day.getDate()), w = dow.has(day.getDay());
    // Cron rule: when both day fields are restricted, either one matching is enough.
    const ok = !parts[2].startsWith("*") && !parts[4].startsWith("*") ? d || w : d && w;
    if (!ok) continue;
    for (const h of [...hour].sort((a, b) => a - b)) for (const m of [...minute].sort((a, b) => a - b)) {
      const t = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (t > from && next.length < count) next.push(t);
    }
  }
  return { parts, next };
}
const cronWords = (spec: string, unit: string) => (spec === "*" ? `every ${unit}` : spec.startsWith("*/") ? `every ${spec.slice(2)} ${unit}s` : `${unit} ${spec}`);

/* ---------- generators ---------- */
const SPF_HOSTS: Record<string, string> = { "Google Workspace": "_spf.google.com", "Microsoft 365": "spf.protection.outlook.com", "Zoho Mail (India)": "zoho.in", "Zoho Mail (global)": "zohomail.com" };
const items = (v = "") => v.split(/[\s,]+/).filter(Boolean);

function spfRecord({ provider, include, ips, policy }: Record<string, string>) {
  if (provider === "This domain sends no email") return "v=spf1 -all";
  const hosts = items(include).map((h) => h.replace(/^include:/i, "").toLowerCase());
  const bad = hosts.find((h) => !/^([a-z0-9_]([a-z0-9_-]*[a-z0-9_])?\.)+[a-z]{2,}$/.test(h));
  if (bad) throw new UserError(`“${bad}” isn't a domain name.`);
  const addresses = items(ips).map((ip) => {
    const [addr, size, extra] = ip.split("/");
    const v4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(addr) && addr.split(".").every((n) => Number(n) <= 255);
    const v6 = !v4 && addr.includes(":") && URL.canParse(`http://[${addr}]`);
    const sizeOk = size === undefined || (/^\d{1,3}$/.test(size) && Number(size) <= (v4 ? 32 : 128));
    if ((!v4 && !v6) || !sizeOk || extra !== undefined) throw new UserError(`“${ip}” isn't an IP address.`);
    return `${v4 ? "ip4" : "ip6"}:${ip}`;
  });
  const parts = [...(SPF_HOSTS[provider] ? [SPF_HOSTS[provider]] : []), ...hosts].map((h) => `include:${h}`).concat(addresses);
  if (!parts.length) throw new UserError("Enter your server's IP address or a sending service.");
  return `v=spf1 ${[...new Set(parts)].join(" ")} ${policy === "Reject" ? "-all" : "~all"}`;
}

function randomBelow(n: number) {
  const a = new Uint32Array(1), limit = 2 ** 32 - (2 ** 32 % n);
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % n;
}
function password(length: number, symbols: boolean) {
  // Look-alike characters (0 O 1 l I) are left out.
  const sets = ["abcdefghijkmnpqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", ...(symbols ? ["!@#$%^&*-_=+?"] : [])];
  const all = sets.join("");
  const out = sets.map((s) => s[randomBelow(s.length)]);
  while (out.length < length) out.push(all[randomBelow(all.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = randomBelow(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join("");
}

/* ---------- network ---------- */
function subnet(cidr: string) {
  const m = cidr.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!m || m.slice(1, 5).some((o) => Number(o) > 255) || Number(m[5]) > 32) throw new UserError("Enter an address and prefix, like 192.168.1.10/24.");
  const bits = Number(m[5]);
  const ip = m.slice(1, 5).reduce((a, o) => a * 256 + Number(o), 0);
  const size = 2 ** (32 - bits), net = ip - (ip % size);
  const dot = (n: number) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join(".");
  return { netmask: dot(2 ** 32 - size), network: dot(net), last: dot(net + size - 1), usable: bits >= 31 ? size : size - 2 };
}
function duration(min: number) {
  if (min >= 1440) return `${nice(min / 1440)} days`;
  if (min >= 60) return `${nice(min / 60)} hours`;
  return `${nice(min)} minutes`;
}

function userAgent(ua: string) {
  const pick = (list: [string, RegExp][]) => { for (const [name, re] of list) { const m = ua.match(re); if (m) return m[1] ? `${name} ${m[1].replace(/_/g, ".")}` : name; } return "Unknown"; };
  return {
    browser: pick([["Edge", /Edg(?:e|A|iOS)?\/([\d.]+)/], ["Opera", /OPR\/([\d.]+)/], ["Samsung Internet", /SamsungBrowser\/([\d.]+)/], ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/], ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/], ["Safari", /Version\/([\d.]+).*Safari/], ["curl", /curl\/([\d.]+)/], ["Googlebot", /Googlebot\/([\d.]+)/], ["Bingbot", /bingbot\/([\d.]+)/]]),
    system: pick([["Windows", /Windows NT ([\d.]+)/], ["Android", /Android ([\d.]+)/], ["iOS", /(?:iPhone|iPad).*? OS ([\d_]+)/], ["macOS", /Mac OS X ([\d_.]+)/], ["ChromeOS", /CrOS/], ["Linux", /Linux/]]),
    device: /bot|crawl|spider|curl|wget/i.test(ua) ? "Automated program" : /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Phone" : "Computer",
  };
}

function base64(mode: string, text: string) {
  if (mode === "Decode") {
    try {
      const bin = atob(text.trim().replace(/-/g, "+").replace(/_/g, "/"));
      return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    } catch { throw new UserError("That isn't Base64 text. It may be damaged, or the data may not be text."); }
  }
  let bin = "";
  new TextEncoder().encode(text).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

/* ---------- regex in a worker, so a runaway pattern can't freeze the page ---------- */
function runRegex(pattern: string, flags: string, text: string): Promise<{ index: number; match: string; groups: string[] }[]> {
  const code = `onmessage=(e)=>{const{pattern,flags,text}=e.data;try{const re=new RegExp(pattern,flags);const out=[];if(re.global){let m;while((m=re.exec(text))&&out.length<200){out.push({index:m.index,match:m[0],groups:m.slice(1).map(String)});if(m[0]==="")re.lastIndex++}}else{const m=re.exec(text);if(m)out.push({index:m.index,match:m[0],groups:m.slice(1).map(String)})}postMessage({out})}catch(err){postMessage({error:err.message})}}`;
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    const worker = new Worker(url);
    const done = () => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); };
    const timer = setTimeout(() => { done(); reject(new UserError("The pattern took too long. It may backtrack endlessly on this text.")); }, 2000);
    worker.onmessage = (e) => { done(); if (e.data.error) reject(new UserError(e.data.error)); else resolve(e.data.out); };
    worker.postMessage({ pattern, flags, text });
  });
}

import { explainError, scanSecrets, diff, timestamp, gitignore } from "./devtools";

export const localTools: Record<string, (input: Input) => Result | Promise<Result>> = {
  ...packLocal,
  "error-explainer": explainError,
  "secret-scanner": scanSecrets,
  "diff-checker": diff,
  "timestamp": timestamp,
  "gitignore-generator": gitignore,
  "email-extract": ({ text }) => {
    const all = need(text, "some text").match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
    const unique = [...new Set(all.map((e) => e.toLowerCase()))].sort();
    if (!unique.length) return result("info", "No email addresses found in that text.");
    return result("good", `${unique.length} different address${unique.length === 1 ? "" : "es"} found. Only email people who agreed to hear from you.`, pre(unique.join("\n")));
  },
  "dmarc-report": ({ text }) => {
    const doc = new DOMParser().parseFromString(need(text, "the report's XML").trim(), "application/xml");
    if (doc.querySelector("parsererror") || !doc.querySelector("feedback")) throw new UserError("That isn't a DMARC report. Unzip the attachment and paste the whole .xml file.");
    const read = (from: Element | Document, path: string) => from.querySelector(path)?.textContent?.trim() || "";
    const date = (s: string) => (Number(s) ? new Date(Number(s) * 1000).toISOString().slice(0, 10) : "");
    const records = [...doc.querySelectorAll("record")].map((r) => ({
      ip: read(r, "row > source_ip"), count: Number(read(r, "row > count")) || 0, action: read(r, "policy_evaluated > disposition"),
      dkim: read(r, "policy_evaluated > dkim"), spf: read(r, "policy_evaluated > spf"), from: read(r, "identifiers > header_from"),
    })).sort((a, b) => b.count - a.count);
    if (!records.length) throw new UserError("The report has no mail records in it.");
    const total = records.reduce((s, r) => s + r.count, 0);
    const failed = records.filter((r) => r.dkim !== "pass" && r.spf !== "pass").reduce((s, r) => s + r.count, 0);
    return result(failed ? "warn" : "good", failed ? `${failed} of ${total} messages failed DMARC.` : `All ${total} messages passed DMARC.`,
      rows([["Report from", read(doc, "report_metadata > org_name")], ["Period", `${date(read(doc, "date_range > begin"))} to ${date(read(doc, "date_range > end"))}`], ["Your domain", read(doc, "policy_published > domain")], ["Your policy", read(doc, "policy_published > p")]]),
      table(["Sending IP", "Messages", "DKIM", "SPF", "What happened", "From domain"], records.slice(0, 100).map((r) => [r.ip, r.count, r.dkim, r.spf, r.action, r.from])));
  },
  "spf-generator": (input) => {
    const record = spfRecord(input);
    return result("good", "Add this as a TXT record on your domain. Replace any old SPF record.", rows([["Type", "TXT"], ["Name / Host", "@"]]), pre(record, "Value"));
  },
  "dmarc-generator": ({ domain, policy, email }) => {
    const name = need(domain, "your domain").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(name)) throw new UserError("Enter a domain name such as example.com.");
    const to = (email || "").trim();
    if (to && !/^[^\s@;,]+@[^\s@;,]+\.[a-z]{2,}$/i.test(to)) throw new UserError("That report address isn't a valid email.");
    const p = policy === "Reject it" ? "reject" : policy === "Send it to spam" ? "quarantine" : "none";
    const outside = to && !to.toLowerCase().endsWith(`@${name}`) && !to.toLowerCase().endsWith(`.${name}`);
    return result(outside ? "warn" : "good", outside ? "Add the record below. Reports to another domain also need that domain's permission." : "Add this as a TXT record on your domain.",
      rows([["Type", "TXT"], ["Name / Host", "_dmarc"], ["Full name", `_dmarc.${name}`]]), pre(`v=DMARC1; p=${p}${to ? `; rua=mailto:${to}` : ""}`, "Value"),
      outside ? rows([["Permission record name", `${name}._report._dmarc.${to.split("@")[1]}`], ["Permission record value", "v=DMARC1"]], "To be added by the receiving domain") : null);
  },
  "password-generator": ({ length, symbols, count }) => {
    const size = Math.floor(num(length, "the length", 8)), many = Math.floor(num(count, "how many", 1));
    if (size > 128 || many > 50) throw new UserError("Choose up to 128 characters and up to 50 passwords.");
    return result("good", `${many} password${many === 1 ? "" : "s"} of ${size} characters. Nothing was sent or saved.`, pre(Array.from({ length: many }, () => password(size, symbols !== "No")).join("\n")));
  },
  "my-ip": async () => {
    let ip: string;
    try { ip = ((await (await fetch("https://api64.ipify.org?format=json")).json()) as { ip: string }).ip; }
    catch { throw new UserError("Couldn't reach the address service. Check your connection or ad blocker."); }
    return result("good", `Your public IP address is ${ip}.`, rows([["Address", ip], ["Version", ip.includes(":") ? "IPv6" : "IPv4"], ["Seen by", "api64.ipify.org"]]));
  },
  "password-strength": ({ password }) => {
    const pw = need(password, "a password");
    const { bits, problems } = strength(pw);
    const level = bits < 36 ? "Very weak" : bits < 55 ? "Weak" : bits < 75 ? "Fair" : bits < 100 ? "Strong" : "Very strong";
    const items: CheckInput[] = [pw.length >= 14 ? [true, "14 characters or more"] : [pw.length >= 10 ? "warn" : false, `${pw.length} characters`, "Longer is the easiest improvement."], ...problems.map((p): CheckInput => [false, p])];
    return result(bits < 55 ? "bad" : bits < 75 ? "warn" : "good", `${level}. This is an estimate; also use a different password on every site.`, checks(items), rows([["Estimated strength", `${Math.round(bits)} bits`]]));
  },
  "data-breach": async ({ password }) => {
    const hash = (await digest("SHA-1", need(password, "a password"))).toUpperCase();
    let body: string;
    try {
      const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { "Add-Padding": "true" } });
      if (!res.ok) throw new Error();
      body = await res.text();
    } catch { throw new UserError("Couldn't reach the leaked password service. Try again."); }
    const line = body.split("\n").find((l) => l.startsWith(hash.slice(5)));
    const count = line ? Number(line.split(":")[1]) : 0;
    const more = links([["Check an email address at Have I Been Pwned", "https://haveibeenpwned.com"]]);
    return count ? result("bad", `This password appears ${nice(count)} times in known leaks. Stop using it.`, more) : result("good", "This password isn't in the known leaks checked. That doesn't make it strong.", more);
  },
  "email-header": ({ text }) => {
    const raw = need(text, "the email headers").replace(/\r/g, "").split("\n\n")[0].replace(/\n[ \t]+/g, " ");
    const headers = raw.split("\n").map((l) => l.match(/^([A-Za-z0-9-]+):\s*(.*)$/)).filter(Boolean) as RegExpMatchArray[];
    if (headers.length < 3) throw new UserError("That doesn't look like email headers. Copy the full “original” message.");
    const all = (k: string) => headers.filter((h) => h[1].toLowerCase() === k).map((h) => h[2]);
    const one = (k: string) => all(k)[0];
    const auth = all("authentication-results").join(" ");
    const items: CheckInput[] = ["spf", "dkim", "dmarc"].map((k): CheckInput => {
      const v = auth.match(new RegExp(`\\b${k}=(\\w+)`, "i"))?.[1]?.toLowerCase();
      return v === "pass" ? [true, `${k.toUpperCase()} passed`] : v ? [v === "fail" ? false : "warn", `${k.toUpperCase()}: ${v}`] : ["warn", `${k.toUpperCase()} result not stated`];
    });
    const hops = all("received").reverse().map((h) => {
      const [path, date] = [h.split(";")[0], h.split(";").pop()!.trim()];
      return { from: path.match(/from\s+(\S+)/i)?.[1] || "-", by: path.match(/\bby\s+(\S+)/i)?.[1] || "-", time: new Date(date.replace(/\s*\(.*\)$/, "")) };
    });
    return result(worst(items), "Headers read. Only trust results added by your own email provider.", checks(items), rows([["From", one("from")], ["To", one("to")], ["Subject", one("subject")], ["Date", one("date")], ["Reply-To", one("reply-to")], ["Return-Path", one("return-path")], ["Message ID", one("message-id")]]), table(["Step", "From", "Received by", "Delay"], hops.map((h, i) => [i + 1, h.from, h.by, i && !isNaN(+h.time) && !isNaN(+hops[i - 1].time) ? `${Math.max(0, Math.round((+h.time - +hops[i - 1].time) / 1000))} s` : "-"]), "Route"));
  },
  "keyword-density": ({ text }) => {
    const words = wordsOf(need(text)).map((w) => w.toLowerCase());
    const top = (n: number) => {
      const count = new Map<string, number>();
      for (let i = 0; i + n <= words.length; i++) {
        const group = words.slice(i, i + n);
        if (STOP.has(group[0]) || STOP.has(group[n - 1]) || (n === 1 && group[0].length < 2)) continue;
        const key = group.join(" ");
        count.set(key, (count.get(key) || 0) + 1);
      }
      return [...count].filter(([, c]) => n === 1 || c > 1).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([w, c]) => [w, c, `${((c * n * 100) / words.length).toFixed(1)}%`]);
    };
    return result("info", `${words.length} words checked.`, table(["Word", "Times", "Share"], top(1), "Single words"), table(["Phrase", "Times", "Share"], top(2), "Two-word phrases"), table(["Phrase", "Times", "Share"], top(3), "Three-word phrases"));
  },
  "word-count": ({ text }) => {
    const t = need(text), w = wordsOf(t).length;
    return result("info", `${nice(w)} words.`, rows([["Words", nice(w)], ["Characters", nice([...t].length)], ["Characters without spaces", nice([...t.replace(/\s/g, "")].length)], ["Sentences", nice(sentencesOf(t).length)], ["Paragraphs", nice(t.split(/\n\s*\n/).filter((p) => p.trim()).length)], ["Reading time", `${Math.max(1, Math.round(w / 200))} min`]]));
  },
  readability: ({ text }) => {
    const t = need(text), words = wordsOf(t), s = Math.max(1, sentencesOf(t).length);
    if (!/[a-z]{3}/i.test(t)) throw new UserError("Readability scoring works on English text only.");
    if (words.length < 30) throw new UserError("Enter at least 30 words for a meaningful score.");
    const syl = words.reduce((a, w) => a + syllables(w), 0);
    const ease = Math.max(0, Math.min(100, 206.835 - 1.015 * (words.length / s) - 84.6 * (syl / words.length)));
    const grade = Math.max(0, 0.39 * (words.length / s) + 11.8 * (syl / words.length) - 15.59);
    const long = sentencesOf(t).filter((x) => wordsOf(x).length > 25);
    return result(ease >= 60 ? "good" : ease >= 40 ? "warn" : "bad", `${ease >= 60 ? "Easy to read" : ease >= 40 ? "Fairly hard to read" : "Hard to read"}: reading ease ${Math.round(ease)} out of 100.`, rows([["Flesch reading ease", Math.round(ease)], ["School grade level", grade.toFixed(1)], ["Average words per sentence", (words.length / s).toFixed(1)], ["Long sentences (over 25 words)", long.length]]), list(long.slice(0, 5), "Consider splitting"));
  },
  grammar: async ({ text }) => {
    const t = need(text);
    if (t.length > 15000) throw new UserError("Check up to 15,000 characters at a time.");
    let matches: { message: string; offset: number; length: number; replacements: { value: string }[] }[];
    try {
      const res = await fetch("https://api.languagetool.org/v2/check", { method: "POST", body: new URLSearchParams({ text: t, language: "auto" }) });
      if (!res.ok) throw new Error();
      matches = ((await res.json()) as { matches: typeof matches }).matches;
    } catch { throw new UserError("The grammar service didn't respond, or its free limit was reached. Try again in a minute."); }
    return result(matches.length ? "warn" : "good", matches.length ? `${matches.length} suggestion${matches.length > 1 ? "s" : ""}.` : "No problems found.", table(["Text", "Problem", "Try"], matches.slice(0, 100).map((m) => [t.slice(m.offset, m.offset + m.length), m.message, m.replacements.slice(0, 3).map((r) => r.value).join(", ")])));
  },
  plagiarism: ({ text }) => {
    const picks = sentencesOf(need(text)).filter((s) => wordsOf(s).length >= 8).sort((a, b) => b.length - a.length).slice(0, 8);
    if (!picks.length) throw new UserError("Enter at least one sentence of 8 words or more.");
    return result("info", "Open each search. An exact match on another site suggests copying. We don't give a score.", links(picks.map((s) => { const q = wordsOf(s).length > 30 ? s.split(/\s+/).slice(0, 30).join(" ") : s; return [`“${s.length > 90 ? `${s.slice(0, 90)}…` : s}”`, `https://www.google.com/search?q=${encodeURIComponent(`"${q}"`)}`] as [string, string]; }), "Exact-phrase searches"));
  },

  json: ({ text }) => {
    const t = need(text, "some JSON");
    try {
      const value = JSON.parse(t);
      const kind = Array.isArray(value) ? `a list of ${value.length} ${value.length === 1 ? "item" : "items"}` : value && typeof value === "object" ? `an object with ${Object.keys(value).length} ${Object.keys(value).length === 1 ? "key" : "keys"}` : `a ${value === null ? "null" : typeof value}`;
      return result("good", `Valid JSON: ${kind}.`, pre(JSON.stringify(value, null, 2), "Formatted"), pre(JSON.stringify(value), "Minified"));
    } catch (e) {
      const msg = (e as Error).message;
      const at = Number(msg.match(/position (\d+)/)?.[1]);
      const where = Number.isFinite(at) ? ` Near line ${t.slice(0, at).split("\n").length}.` : "";
      return result("bad", `Not valid JSON.${where}`, rows([["Reader's message", msg]]));
    }
  },
  regex: async ({ pattern, flags, text }) => {
    const found = await runRegex(need(pattern, "a pattern"), (flags || "").trim(), need(text));
    return result(found.length ? "good" : "info", found.length ? `${found.length} match${found.length > 1 ? "es" : ""}${found.length === 200 ? " (stopped at 200)" : ""}.` : "No matches.", table(["Position", "Match", "Groups"], found.map((m) => [m.index, m.match, m.groups.join(" | ")])));
  },
  base64: ({ mode, text }) => result("good", mode === "Decode" ? "Decoded." : "Encoded.", pre(base64(mode, need(text)), "Result")),
  "url-encode": ({ mode, text }) => {
    try { return result("good", mode === "Decode" ? "Decoded." : "Encoded.", pre(mode === "Decode" ? decodeURIComponent(need(text)) : encodeURIComponent(need(text)), "Result")); }
    catch (e) { if (e instanceof URIError) throw new UserError("That text has a broken % code, so it can't be decoded."); throw e; }
  },
  jwt: ({ text }) => {
    const parts = need(text, "a token").trim().replace(/^Bearer\s+/i, "").split(".");
    if (parts.length !== 3) throw new UserError("A JWT has three parts separated by dots.");
    let header: object, payload: Record<string, unknown>;
    try { header = JSON.parse(base64("Decode", parts[0])); payload = JSON.parse(base64("Decode", parts[1])); }
    catch { throw new UserError("The token's contents couldn't be decoded."); }
    const when = (k: string) => (typeof payload[k] === "number" ? new Date((payload[k] as number) * 1000).toLocaleString() : undefined);
    const expired = typeof payload.exp === "number" && payload.exp * 1000 < Date.now();
    return result(expired ? "warn" : "info", `${expired ? "This token has expired. " : ""}Decoded only: the signature was not checked.`, rows([["Issued", when("iat")], ["Not valid before", when("nbf")], ["Expires", when("exp")]]), pre(JSON.stringify(header, null, 2), "Header"), pre(JSON.stringify(payload, null, 2), "Contents"));
  },
  hash: async ({ text }) => {
    const t = need(text);
    return result("good", "Fingerprints of your text.", rows([["MD5", md5(t)], ["SHA-1", await digest("SHA-1", t)], ["SHA-256", await digest("SHA-256", t)], ["SHA-384", await digest("SHA-384", t)], ["SHA-512", await digest("SHA-512", t)]]));
  },
  cron: ({ expr }) => {
    const { parts, next } = cronNext(need(expr, "a cron expression"));
    const [mi, h, d, mo, w] = parts;
    return result(next.length ? "good" : "warn", next.length ? `Next run: ${next[0].toLocaleString()}.` : "This schedule never runs.", rows([["Minute", cronWords(mi, "minute")], ["Hour", cronWords(h, "hour")], ["Day of month", cronWords(d, "day")], ["Month", cronWords(mo, "month")], ["Weekday", w === "*" ? "any" : w]]), list(next.map((t) => t.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })), "Next runs"));
  },
  "user-agent": ({ ua }) => {
    const s = ua?.trim() || navigator.userAgent;
    const u = userAgent(s);
    return result("info", `${u.browser} on ${u.system}.`, rows([["Browser", u.browser], ["System", u.system], ["Kind", u.device]]), pre(s, "User agent"));
  },
  uuid: ({ count }) => {
    const n = Math.floor(num(count, "a count", 1));
    if (n > 200) throw new UserError("Generate up to 200 at a time.");
    const one = () => {
      const b = crypto.getRandomValues(new Uint8Array(16));
      b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      return hex(b.buffer).replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
    };
    return result("good", `${n} new UUID${n > 1 ? "s" : ""}.`, pre(Array.from({ length: n }, one).join("\n"), "UUIDs"));
  },

  sizer: ({ kind, visits }) => {
    const v = num(visits, "monthly visits");
    const level = v > 500000 ? 2 : v > 50000 ? 1 : 0;
    const options: Record<string, [string, string][]> = {
      "Static website": [["static", "Managed by the host"], ["static", "Managed by the host"], ["static", "Managed by the host"]],
      "WordPress site or shop": [["shared", "Set by the plan"], ["wordpress", "Set by the plan"], ["cloud", "8 GB or more"]],
      "Web app or API": [["vps", "1 to 2 GB"], ["vps", "4 to 8 GB"], ["cloud", "16 GB or more, over several servers"]],
      "Game server": [["vps", "4 GB"], ["vps", "8 GB"], ["dedicated", "16 GB or more"]],
    };
    const [id, ram] = (options[kind] || options["Web app or API"])[level];
    const t = types.find((x) => x.id === id)!;
    return result("info", `Start with ${t.short}.`, rows([["Hosting type", t.name], ["Memory", ram]]), links([[`See ${t.short} providers`, `/providers/${id}`]]));
  },
  uptime: ({ pct }) => {
    const p = num(pct, "a percentage");
    if (p > 100) throw new UserError("A percentage can't be more than 100.");
    const down = 1 - p / 100;
    return result("info", `${p}% uptime allows about ${duration(525600 * down)} of downtime a year.`, rows([["Per day", duration(1440 * down)], ["Per 30 days", duration(43200 * down)], ["Per year", duration(525600 * down)]]));
  },
  bandwidth: ({ visits, pages, mb }) => {
    const gb = (num(visits, "visits") * num(pages, "pages per visit") * num(mb, "page size")) / 1000;
    return result("info", `About ${nice(gb)} GB a month.`, rows([["Monthly transfer", `${nice(gb)} GB`], ["With 50% headroom", `${nice(gb * 1.5)} GB`]]));
  },
  subnet: ({ cidr }) => {
    const s = subnet(need(cidr, "an address and prefix"));
    return result("good", `Network ${s.network} with ${nice(s.usable)} usable addresses.`, rows([["Netmask", s.netmask], ["Network", s.network], ["Last address", s.last], ["Usable hosts", nice(s.usable)]]));
  },
};
