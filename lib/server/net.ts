// Everything a visitor can aim at a host goes through here, so private, loopback
// and reserved addresses are refused (including after redirects).
import { connect, isIP } from "node:net";
import { domainToASCII } from "node:url";
import { UserError } from "../result";
import { notice } from "./setup";

const v4 = (ip: string) => ip.split(".").reduce((a, o) => a * 256 + Number(o), 0);
const BLOCKED4: [string, number][] = [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3]];

export function isPublicIp(ip: string): boolean {
  if (isIP(ip) === 4) return !BLOCKED4.some(([base, bits]) => Math.floor(v4(ip) / 2 ** (32 - bits)) === Math.floor(v4(base) / 2 ** (32 - bits)));
  if (isIP(ip) === 6) {
    // Only global unicast (2000::/3), minus Teredo, documentation and 6to4 ranges.
    const parts = ip.toLowerCase().split(":");
    const first = parseInt(parts[0] || "0", 16), second = parseInt(parts[1] || "0", 16);
    if (first < 0x2000 || first > 0x3fff) return false;
    if (first === 0x2002) return false;
    return !(first === 0x2001 && (second === 0 || second === 0xdb8));
  }
  return false;
}

export function cleanDomain(input: unknown): string {
  let s = String(input || "").trim().toLowerCase();
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, "").split(/[/?#]/)[0].split("@").pop()!.replace(/:\d+$/, "").replace(/\.$/, "");
  s = domainToASCII(s);
  if (!s || s.length > 253 || isIP(s) || !/^([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\.)+[a-z][a-z0-9-]{1,62}$/.test(s)) throw new UserError("Enter a domain name such as example.com.");
  if (/\.(local|localhost|internal|lan|home|arpa)$/.test(s)) throw new UserError("Private network names can't be checked.");
  return s;
}
export function cleanHost(input: unknown): string {
  const s = String(input || "").trim().replace(/^\[|\]$/g, "");
  return isIP(s) ? s : cleanDomain(s);
}
export function cleanUrl(input: unknown): URL {
  let s = String(input || "").trim();
  if (!s) throw new UserError("Enter a page address such as https://example.com.");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = `https://${s}`;
  let u: URL;
  try { u = new URL(s); } catch { throw new UserError("That isn't a valid web address."); }
  if (!/^https?:$/.test(u.protocol)) throw new UserError("Only http and https addresses can be checked.");
  if (u.port && !["80", "443", "8080", "8443"].includes(u.port)) throw new UserError("Only standard web ports can be checked.");
  u.username = u.password = "";
  cleanHost(u.hostname);
  return u;
}

/* ---------- DNS over HTTPS ---------- */
export const TYPE_CODE: Record<string, number> = { A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, CAA: 257, SRV: 33 };
export const DOH = [
  ["Cloudflare", "https://cloudflare-dns.com/dns-query"],
  ["Google", "https://dns.google/resolve"],
  ["AdGuard", "https://dns.adguard-dns.com/resolve"],
  ["AliDNS", "https://dns.alidns.com/resolve"],
  ["DNS.SB", "https://doh.sb/dns-query"],
] as const;

export async function doh(name: string, type: string, endpoint: string = DOH[0][1]): Promise<{ status: number; values: string[] }> {
  const res = await fetch(`${endpoint}?name=${encodeURIComponent(name)}&type=${type}`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`DNS ${res.status}`);
  const json = (await res.json()) as { Status: number; Answer?: { type: number; data: string }[] };
  const values = (json.Answer || []).filter((a) => a.type === TYPE_CODE[type]).map((a) => {
    // TXT arrives as one or more quoted strings that belong together.
    if (type === "TXT") return a.data.startsWith('"') ? [...a.data.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\(.)/g, "$1")).join("") : a.data;
    if (type === "CAA" && a.data.startsWith("\\#")) return decodeCaa(a.data);
    return a.data.replace(/\.$/, "");
  });
  return { status: json.Status, values };
}
function decodeCaa(data: string) {
  const b = data.split(/\s+/).slice(2).map((h) => parseInt(h, 16));
  const tag = String.fromCharCode(...b.slice(2, 2 + b[1]));
  return `${b[0]} ${tag} "${String.fromCharCode(...b.slice(2 + b[1]))}"`;
}

/** Records of one type. A name with no such record gives an empty list. */
export async function query(name: string, type: string): Promise<string[]> {
  for (const [, endpoint] of DOH.slice(0, 2)) {
    try {
      const r = await doh(name, type, endpoint);
      if (r.status === 0 || r.status === 3) return r.values;
    } catch { /* try the next resolver */ }
  }
  throw new UserError(`The DNS lookup for ${name} failed. Try again.`);
}

/** All addresses of a host, refusing it if any of them is not public. */
export async function resolvePublic(host: string): Promise<string[]> {
  const name = host.replace(/^\[|\]$/g, "");
  let found: string[];
  if (isIP(name)) found = [name];
  else {
    const [a, aaaa] = await Promise.all([query(name, "A"), query(name, "AAAA").catch(() => [] as string[])]);
    found = [...a, ...aaaa];
    if (!found.length) throw new UserError(`${name} could not be found. Check the spelling.`);
  }
  if (found.some((ip) => !isPublicIp(ip))) throw new UserError("Private, local and reserved addresses can't be checked.");
  return found;
}

/* ---------- HTTP ---------- */
const UA = "Mozilla/5.0 (compatible; HostingKitTools/1.0)";
export type Page = {
  url: string; status: number; statusText: string; headers: Headers; cookies: string[]; text: string; size: number; truncated: boolean;
  chain: { url: string; status: number }[]; firstByte: number; total: number;
};

const TLS_PROBLEM = "The site's security certificate isn't trusted (expired, wrong name or incomplete).";
export function explain(e: unknown): string {
  if (e instanceof UserError) return e.message;
  const err = e as { name?: string; cause?: { code?: string }; code?: string };
  const code = err.cause?.code || err.code || "";
  if (err.name === "TimeoutError" || /TIMEOUT|ETIMEDOUT/.test(code)) return "The server took too long to answer.";
  if (/CERT|TLS|SSL|SELF_SIGNED|VERIFY/.test(code)) return TLS_PROBLEM;
  if (code === "ECONNREFUSED") return "The server refused the connection.";
  return "The connection failed. The server may be down or blocking automated visits.";
}

async function readBody(res: Response, max: number) {
  const reader = res.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0, truncated = false;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
    if (size >= max) { truncated = true; await reader.cancel(); break; }
  }
  return { text: Buffer.concat(chunks).toString("utf8"), size, truncated };
}

/** Fetch a public URL, following redirects one hop at a time. */
export async function get(input: unknown, { method = "GET", maxBytes = 1_500_000, timeout = 12000, redirects = 6, encoded = false } = {}): Promise<Page> {
  let u = cleanUrl(input instanceof URL ? input.href : input);
  const chain: Page["chain"] = [];
  for (let i = 0; i <= redirects; i++) {
    await resolvePublic(u.hostname);
    const t0 = Date.now();
    let res: Response;
    // "encoded" keeps the Content-Encoding header: Cloudflare otherwise unpacks the reply and hides it.
    // Use it only without reading the body (maxBytes 0).
    const raw = encoded ? { encodeResponseBody: "manual" } : {};
    try { res = await fetch(u, { ...raw, method, redirect: "manual", headers: { "user-agent": UA, accept: "text/html,*/*", ...(encoded ? { "accept-encoding": "br, gzip" } : {}) }, signal: AbortSignal.timeout(timeout) }); }
    catch (e) { throw new UserError(explain(e)); }
    // Cloudflare reports certificate failures as these statuses instead of throwing.
    if (res.status === 525 || res.status === 526) throw new UserError(TLS_PROBLEM);
    const firstByte = Date.now() - t0;
    chain.push({ url: u.href, status: res.status });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next && redirects > 0) {
      await res.body?.cancel();
      u = cleanUrl(new URL(next, u).href);
      if (chain.some((c) => c.url === u.href)) throw new UserError("The address redirects in a loop.");
      continue;
    }
    let body = { text: "", size: 0, truncated: false };
    if (method === "HEAD" || !maxBytes) await res.body?.cancel();
    else body = await readBody(res, maxBytes);
    notice(res.headers, body.text);
    return { url: u.href, status: res.status, statusText: res.statusText, headers: res.headers, cookies: res.headers.getSetCookie?.() ?? [], chain, firstByte, total: Date.now() - t0, ...body };
  }
  throw new UserError("Too many redirects.");
}

/** JSON from a fixed, trusted third-party service. */
export async function apiJson<T = any>(url: string, { timeout = 20000, headers = {}, ...init }: Omit<RequestInit, "headers"> & { timeout?: number; headers?: Record<string, string> } = {}): Promise<T> {
  let res: Response;
  try { res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout), headers: { "user-agent": UA, accept: "application/json", ...headers } }); }
  catch { throw new UserError("The outside service this tool relies on didn't respond. Try again later."); }
  if (res.status === 429) throw new UserError("The free service this tool relies on has reached its limit. Try again later.");
  if (!res.ok) { const e = new UserError(`The outside service returned an error (${res.status}). Try again later.`); e.status = res.status; throw e; }
  try { return (await res.json()) as T; }
  catch { throw new UserError("The outside service sent an unreadable answer. Try again later."); }
}

/* ---------- TCP ---------- */
export function tryPort(address: string, port: number, timeout = 3000): Promise<{ open: boolean; time: number }> {
  return new Promise((resolve) => {
    const t0 = Date.now();
    let settled = false;
    const s = connect({ host: address, port });
    const done = (open: boolean) => { if (settled) return; settled = true; clearTimeout(timer); s.destroy(); resolve({ open, time: Date.now() - t0 }); };
    const timer = setTimeout(() => done(false), timeout);
    s.once("connect", () => done(true));
    s.once("error", () => done(false));
  });
}

/** Cloudflare Workers allow only a few connections at once, so work in small groups. */
export async function inBatches<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}
