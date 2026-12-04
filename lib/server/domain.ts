// Domain, DNS, email-record and block-list tools.
import { connect, isIP } from "node:net";
import { UserError, result, rows, table, checks, list, pre, worst, day, daysUntil, type CheckInput, type Result } from "../result";
import { cleanDomain, cleanHost, query, doh, DOH, resolvePublic, isPublicIp, apiJson } from "./net";
import type { Handlers } from "./types";

/* ---------- registration data (RDAP, with WHOIS fallback) ---------- */
let bootstrap: { services: [string[], string[]][] } | undefined;
async function rdapBase(tld: string) {
  bootstrap ||= await apiJson("https://data.iana.org/rdap/dns.json");
  return bootstrap!.services.find(([tlds]) => tlds.includes(tld))?.[1].find((u) => u.startsWith("https:"));
}

function whoisQuery(server: string, name: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const s = connect({ host: server, port: 43 });
    let data = "", failed = false;
    const timer = setTimeout(() => { failed = true; s.destroy(); }, 10000);
    const fail = () => reject(new UserError("The registry's WHOIS server didn't respond. Try again later."));
    s.on("connect", () => s.write(`${name}\r\n`));
    s.on("data", (c) => { data += c; if (data.length > 100_000) s.destroy(); });
    s.on("error", () => { failed = true; });
    s.on("close", () => { clearTimeout(timer); if (failed || !data) fail(); else resolve(data); });
  });
}

/** The part of a name that is actually registered: example.com, or example.co.in. */
export function registrable(name: string) {
  const p = name.split(".");
  const second = p.length > 2 && p.at(-1)!.length === 2 && /^(co|com|net|org|gov|edu|ac|firm|gen|ind)$/.test(p.at(-2)!);
  return p.slice(second ? -3 : -2).join(".");
}

type Registration = { domain: string; found: boolean; source: string; registrar?: string; created?: string; expires?: string; updated?: string; status: string[]; nameservers: string[]; raw?: string };

export async function registration(input: unknown): Promise<Registration> {
  const domain = registrable(cleanDomain(input));
  const tld = domain.split(".").pop()!;
  const base = await rdapBase(tld);
  const empty = { status: [], nameservers: [] };
  if (base) {
    let j: any;
    try { j = await apiJson(new URL(`domain/${domain}`, base.endsWith("/") ? base : `${base}/`).href); }
    catch (e) { if ((e as UserError).status === 404) return { domain, found: false, source: "RDAP", ...empty }; throw e; }
    const event = (a: string) => j.events?.find((e: any) => e.eventAction === a)?.eventDate;
    const registrar = j.entities?.find((e: any) => e.roles?.includes("registrar"));
    return {
      domain, found: true, source: "RDAP",
      registrar: registrar?.vcardArray?.[1]?.find((v: any) => v[0] === "fn")?.[3],
      created: event("registration"), expires: event("expiration"), updated: event("last changed"),
      status: j.status || [], nameservers: (j.nameservers || []).map((n: any) => n.ldhName?.toLowerCase()).filter(Boolean),
    };
  }
  const iana = await whoisQuery("whois.iana.org", tld);
  const server = iana.match(/^whois:\s*(\S+)/im)?.[1];
  if (!server) throw new UserError(`The .${tld} registry doesn't offer a public lookup. Check with a registrar.`);
  const raw = await whoisQuery(server, domain);
  const field = (re: RegExp) => raw.match(re)?.[1]?.trim();
  const nameservers = [...raw.matchAll(/^\s*(?:name server|nserver):\s*(\S+)/gim)].map((m) => m[1].toLowerCase());
  const registrar = field(/^\s*registrar(?: name)?:\s*(.+)$/im);
  const created = field(/^\s*(?:creation date|created(?: on)?|registered on):\s*(.+)$/im);
  const found = Boolean(registrar || created || nameservers.length);
  if (!found && !/^\s*(no match|not found|no data found|no entries found|domain not found|status:\s*(free|available))|is available for registration|no object found/im.test(raw))
    throw new UserError("The registry's answer couldn't be understood. Check with a registrar.");
  return {
    domain, found, source: `WHOIS (${server})`, raw: raw.slice(0, 4000), registrar, created,
    expires: field(/^\s*(?:registry expiry date|expiry date|expiration date|paid-till|expires(?: on)?):\s*(.+)$/im),
    updated: field(/^\s*(?:updated date|last updated(?: on)?):\s*(.+)$/im), status: [], nameservers,
  };
}

const missing = (r: Registration) => result("info", `No registration record was found for ${r.domain}.`);
const regRows = (r: Registration) => rows([["Domain", r.domain], ["Registrar", r.registrar], ["Registered", day(r.created) || r.created], ["Last changed", day(r.updated) || r.updated], ["Expires", day(r.expires) || r.expires], ["Status", r.status.join(", ")], ["Nameservers", r.nameservers.join(", ")], ["Source", r.source]]);

function age(from: string) {
  const days = Math.floor((Date.now() - +new Date(from)) / 864e5);
  const y = Math.floor(days / 365.2425), m = Math.floor((days - y * 365.2425) / 30.44);
  return y ? `${y} years, ${m} months` : m ? `${m} months` : `${days} days`;
}

/* ---------- DNS ---------- */
const RECORD_TYPES = ["A", "AAAA", "CNAME", "MX", "NS", "TXT", "SOA", "CAA"];
const pickType = (t: unknown, allowed = RECORD_TYPES) => {
  if (!allowed.includes(String(t))) throw new UserError("Choose a record type from the list.");
  return String(t);
};
export async function mailHosts(domain: string) {
  const mx = (await query(domain, "MX")).map((v) => { const [p, ...host] = v.split(" "); return { priority: Number(p), exchange: host.join(" ") }; }).sort((a, b) => a.priority - b.priority);
  return { mx, nullMx: mx.length === 1 && !mx[0].exchange.replace(/\./g, "") };
}

async function recordResult(domain: string, type: string, emptyText?: string) {
  const out = await query(domain, type);
  return result(out.length ? "good" : "info", out.length ? `Found ${out.length} ${type} record${out.length > 1 ? "s" : ""} for ${domain}.` : emptyText || `${domain} has no ${type} records.`, list(out, `${type} records`));
}

/* ---------- email records ---------- */
export async function spfChecks(domain: string): Promise<{ found: string[]; items: CheckInput[] }> {
  const found = (await query(domain, "TXT")).filter((t) => /^v=spf1(\s|$)/i.test(t));
  if (!found.length) return { found, items: [[false, "No SPF record", "Add a TXT record starting with v=spf1."]] };
  if (found.length > 1) return { found, items: [[false, "More than one SPF record", "Receivers treat this as an error. Merge them into one."]] };
  const all = found[0].match(/(?:^|\s)([-~?+])?all(?:\s|$)/i);
  const q = all ? all[1] || "+" : null;
  const items: CheckInput[] = [[true, "One SPF record found"]];
  if (q === "-" || q === "~") items.push([true, q === "-" ? "Unlisted senders are rejected (-all)" : "Unlisted senders are marked suspicious (~all)"]);
  else if (q === "+") items.push([false, "Anyone may send as this domain (+all)", "Change it to ~all or -all."]);
  else if (q === "?") items.push(["warn", "Neutral policy (?all)", "This gives little protection."]);
  else if (/redirect=/i.test(found[0])) items.push([true, "Policy is taken from another domain (redirect)"]);
  else items.push(["warn", "No “all” rule at the end", "Add ~all or -all."]);
  return { found, items };
}

export async function dmarcChecks(domain: string): Promise<{ found: string[]; items: CheckInput[] }> {
  const read = async (d: string) => (await query(`_dmarc.${d}`, "TXT")).filter((t) => /^v=DMARC1/i.test(t));
  let found = await read(domain);
  if (!found.length && registrable(domain) !== domain) found = await read(registrable(domain));
  if (!found.length) return { found, items: [[false, "No DMARC record", `Add a TXT record at _dmarc.${domain}.`]] };
  if (found.length > 1) return { found, items: [[false, "More than one DMARC record", "Keep only one."]] };
  const p = found[0].match(/;\s*p\s*=\s*(\w+)/i)?.[1]?.toLowerCase();
  const items: CheckInput[] = [[true, "DMARC record found"]];
  if (p === "reject" || p === "quarantine") items.push([true, `Policy is ${p}`]);
  else if (p === "none") items.push(["warn", "Policy is none", "Fake mail is only reported, not blocked."]);
  else items.push([false, "No valid policy (p=)"]);
  items.push(/rua=/i.test(found[0]) ? [true, "Reports are requested"] : ["warn", "No report address (rua)"]);
  return { found, items };
}

const SELECTORS = ["google", "selector1", "selector2", "default", "k1", "k2", "s1", "s2", "dkim", "mail", "smtp", "zoho", "mandrill", "mxvault", "protonmail", "fm1", "pm"];
export async function dkimFind(domain: string, selector?: string) {
  const found = await Promise.all((selector ? [selector] : SELECTORS).map(async (s) => {
    const rec = (await query(`${s}._domainkey.${domain}`, "TXT").catch(() => [] as string[])).find((t) => /(^|;)\s*p=/i.test(t));
    return rec ? { s, rec, revoked: /(^|;)\s*p=\s*(;|$)/i.test(rec) } : null;
  }));
  return found.filter((x): x is { s: string; rec: string; revoked: boolean } => Boolean(x));
}

/* ---------- block lists ---------- */
const LISTS = [["Spamhaus ZEN", "zen.spamhaus.org"], ["SpamCop", "bl.spamcop.net"], ["PSBL", "psbl.surriel.com"], ["UCEPROTECT level 1", "dnsbl-1.uceprotect.net"]];
export async function dnsbl(ip: string): Promise<CheckInput[]> {
  const rev = ip.split(".").reverse().join(".");
  const ask = (name: string) => query(name, "A").catch(() => null);
  return Promise.all(LISTS.map(async ([label, zone]): Promise<CheckInput> => {
    // Every list answers for the test address 127.0.0.2. If it doesn't, our resolver is being refused.
    const probe = await ask(`2.0.0.127.${zone}`);
    if (!probe?.length || probe.some((a) => a.startsWith("127.255."))) return ["warn", `${label}: couldn't check`, "The list refused or ignored this server's request."];
    const hit = await ask(`${rev}.${zone}`);
    if (hit === null || hit.some((a) => a.startsWith("127.255."))) return ["warn", `${label}: couldn't check`];
    return hit.length ? [false, `${label}: listed`, `Return code ${hit.join(", ")}`] : [true, `${label}: not listed`];
  }));
}

const DISPOSABLE = new Set("mailinator.com guerrillamail.com guerrillamail.net guerrillamail.org sharklasers.com grr.la 10minutemail.com 10minutemail.net temp-mail.org tempmail.com tempmailo.com tempr.email throwawaymail.com yopmail.com yopmail.fr trashmail.com trashmail.de getnada.com nada.email dispostable.com maildrop.cc mintemail.com mailnesia.com mohmal.com fakeinbox.com spamgourmet.com mytemp.email moakt.com emailondeck.com tempail.com burnermail.io 33mail.com mailcatch.com inboxkitten.com discard.email discardmail.com spambox.us mail-temp.com tmpmail.org tmpmail.net temp-mail.io 1secmail.com 1secmail.org 1secmail.net luxusmail.org minuteinbox.com harakirimail.com mailsac.com anonaddy.me wegwerfmail.de einrot.com jetable.org".split(" "));
const isDisposable = (d: string) => d.split(".").some((_, i, a) => DISPOSABLE.has(a.slice(i).join(".")));

function parseEmail(input: unknown) {
  const s = String(input || "").trim();
  const m = s.match(/^([A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*)@([^@\s]+)$/);
  if (!m || m[1].length > 64 || s.length > 254) return null;
  try { return { local: m[1], domain: cleanDomain(m[2]) }; } catch { return null; }
}

/** A DNS answer with its status and "authenticated" flag. checking=false skips signature checks. */
async function signed(name: string, type: string, checking = true) {
  const res = await fetch(`${DOH[0][1]}?name=${encodeURIComponent(name)}&type=${type}&do=true${checking ? "" : "&cd=true"}`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new UserError("The DNS lookup failed. Try again.");
  return (await res.json()) as { Status: number; AD?: boolean; Answer?: { type: number }[] };
}

export const domainTools: Handlers = {
  dnssec: async ({ domain }) => {
    const name = cleanDomain(domain);
    const [a, ds, key] = await Promise.all([signed(name, "A"), signed(name, "DS"), signed(name, "DNSKEY")]);
    // DS is record type 43, DNSKEY is 48.
    const hasDs = !!ds.Answer?.some((r) => r.type === 43), hasKey = !!key.Answer?.some((r) => r.type === 48);
    if (a.Status === 2) {
      const unchecked = await signed(name, "A", false);
      if (unchecked.Status === 0) return result("bad", `DNSSEC is broken for ${name}: checking resolvers refuse its answers.`, checks([[false, "Signature check failed", "Fix or remove the DS record at your registrar."]]));
      throw new UserError(`${name}'s DNS servers did not answer properly.`);
    }
    if (a.Status === 3) throw new UserError(`${name} could not be found. Check the spelling.`);
    const list: CheckInput[] = [
      [hasDs ? true : "warn", hasDs ? "The parent zone vouches for this domain (DS record)" : "No DS record at the parent zone"],
      [hasKey ? true : "warn", hasKey ? "The domain publishes signing keys (DNSKEY)" : "No signing keys published"],
      [a.AD ? true : "warn", a.AD ? "A checking resolver verified the answer" : "Answers are not verified"],
    ];
    const on = hasDs && a.AD;
    return result(on ? "good" : "warn", on ? `DNSSEC is on and working for ${name}.` : `DNSSEC is not fully on for ${name}.`, checks(list));
  },
  "caa-check": async ({ domain }) => {
    const name = cleanDomain(domain);
    // Certificate companies look at the name, then each parent, and use the first records found.
    const parts = name.split(".");
    for (let i = 0; i < parts.length - 1; i++) {
      const at = parts.slice(i).join(".");
      const found = await query(at, "CAA");
      if (found.length) return result("good", `${found.length} CAA record${found.length === 1 ? "" : "s"} found on ${at}.`, table(["Rule"], found.map((v) => [v])));
    }
    return result("info", `No CAA record for ${name}. Any certificate company may issue a certificate for it.`);
  },
  "ipv6-check": async ({ domain }) => {
    const name = cleanDomain(domain);
    const www = name.startsWith("www.") ? name : `www.${name}`;
    const [main, sub, ns, mx] = await Promise.all([query(name, "AAAA"), query(www, "AAAA"), query(name, "NS"), query(name, "MX")]);
    const hosts = (names: string[]) => Promise.all(names.slice(0, 4).map((h) => query(h, "AAAA").catch(() => [] as string[]))).then((r) => r.flat());
    const [nsIps, mxIps] = await Promise.all([hosts(ns), hosts(mx.map((r) => r.split(" ")[1]).filter(Boolean))]);
    const list: CheckInput[] = [
      [main.length ? true : "warn", main.length ? `${name} has IPv6` : `${name} has no IPv6 address`, main.join(", ")],
      [sub.length ? true : "warn", sub.length ? `${www} has IPv6` : `${www} has no IPv6 address`, sub.join(", ")],
      ns.length ? [nsIps.length ? true : "warn", nsIps.length ? "Nameservers have IPv6" : "Nameservers have no IPv6"] : null,
      mx.length ? [mxIps.length ? true : "warn", mxIps.length ? "Mail servers have IPv6" : "Mail servers have no IPv6"] : null,
    ];
    const ok = main.length > 0 || sub.length > 0;
    return result(ok ? "good" : "warn", ok ? `${name} can be reached by IPv6 address.` : `${name}'s website has no IPv6 address.`, checks(list));
  },

  "domain-availability": async ({ domain }) => {
    const r = await registration(domain);
    if (r.found) return result("bad", `${r.domain} is already registered.`, regRows(r));
    const ns = await query(r.domain, "NS").catch(() => [] as string[]);
    if (ns.length) return result("bad", `${r.domain} is already in use.`, list(ns, "Nameservers"));
    return result("good", `${r.domain} appears available. Confirm with a registrar before relying on it.`, rows([["Checked using", r.source]]));
  },
  whois: async ({ domain }) => {
    const r = await registration(domain);
    return r.found ? result("good", `Registration record for ${r.domain}.`, regRows(r), pre(r.raw, "Raw record")) : missing(r);
  },
  "domain-age": async ({ domain }) => {
    const r = await registration(domain);
    if (!r.found) return missing(r);
    if (!day(r.created)) return result("warn", `The registry doesn't publish a readable registration date for ${r.domain}.`, regRows(r));
    return result("good", `${r.domain} was registered ${age(r.created!)} ago.`, rows([["Registered on", day(r.created)], ["Registrar", r.registrar]]));
  },
  "domain-expiry": async ({ domain }) => {
    const r = await registration(domain);
    if (!r.found) return missing(r);
    if (!day(r.expires)) return result("warn", `The registry doesn't publish an expiry date for ${r.domain}. Ask your registrar.`, regRows(r));
    const left = daysUntil(r.expires!);
    return result(left < 0 ? "bad" : left < 30 ? "warn" : "good", left < 0 ? `The registration date passed ${-left} days ago.` : `${r.domain} expires in ${left} days.`, rows([["Expiry date", day(r.expires)], ["Registrar", r.registrar]]));
  },
  "dns-lookup": async ({ domain, type }) => {
    const name = cleanDomain(domain);
    const types = !type || type === "All" ? RECORD_TYPES : [pickType(type)];
    const found = await Promise.all(types.map(async (t) => [t, await query(name, t).catch(() => [] as string[])] as const));
    const body = found.flatMap(([t, v]) => v.map((x) => [t, x]));
    return result(body.length ? "good" : "info", body.length ? `Found ${body.length} records for ${name}.` : `No records found for ${name}.`, table(["Type", "Value"], body));
  },
  "dns-propagation": async ({ domain, type }) => {
    const name = cleanDomain(domain);
    const t = pickType(type || "A", ["A", "AAAA", "CNAME", "MX", "NS", "TXT"]);
    const answers = await Promise.all(DOH.map(async ([label, endpoint]) => {
      try { const r = await doh(name, t, endpoint); return [label, r.status === 0 || r.status === 3 ? r.values.sort().join(", ") || "No record" : "No reply"]; }
      catch { return [label, "No reply"]; }
    }));
    const got = answers.filter((a) => a[1] !== "No reply");
    if (!got.length) throw new UserError("None of the DNS services replied. Try again.");
    const same = new Set(got.map((a) => a[1])).size === 1;
    return result(same ? "good" : "warn", same ? `All ${got.length} services that replied give the same answer.` : "The services give different answers.", table(["DNS service", "Answer"], answers));
  },
  "reverse-dns": async ({ ip }) => {
    const addr = String(ip || "").trim();
    if (!isIP(addr) || !isPublicIp(addr)) throw new UserError("Enter a public IP address such as 8.8.8.8.");
    const names = await query(reverseName(addr), "PTR");
    return result(names.length ? "good" : "info", names.length ? `${addr} points back to ${names[0]}.` : `${addr} has no reverse DNS name.`, list(names, "Names"));
  },
  "ns-check": ({ domain }) => recordResult(cleanDomain(domain), "NS", "No nameservers here. Subdomains usually have none of their own."),
  "mx-check": async ({ domain }) => {
    const name = cleanDomain(domain);
    const { mx, nullMx } = await mailHosts(name);
    if (nullMx) return result("info", `${name} states that it does not accept email.`);
    return result(mx.length ? "good" : "warn", mx.length ? `${mx.length} mail server${mx.length > 1 ? "s" : ""} for ${name}.` : `${name} has no MX records.`, table(["Priority", "Mail server"], mx.map((m) => [m.priority, m.exchange])));
  },
  "cname-check": ({ domain }) => recordResult(cleanDomain(domain), "CNAME", "This name is not an alias (no CNAME record)."),
  "txt-check": ({ domain }) => recordResult(cleanDomain(domain), "TXT"),
  "subdomain-finder": async ({ domain }) => {
    const name = cleanDomain(domain);
    let names: string[], source: string;
    try {
      const j = await apiJson<{ dns_names: string[] }[]>(`https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(name)}&include_subdomains=true&expand=dns_names`);
      names = j.flatMap((c) => c.dns_names); source = "Cert Spotter";
    } catch {
      const j = await apiJson<{ name_value: string }[]>(`https://crt.sh/?q=${encodeURIComponent(`%.${name}`)}&output=json`, { timeout: 25000 });
      names = j.flatMap((c) => c.name_value.split("\n")); source = "crt.sh";
    }
    const subs = [...new Set(names.map((n) => n.toLowerCase().replace(/^\*\./, "")))].filter((n) => n.endsWith(`.${name}`)).sort();
    return result(subs.length ? "good" : "info", subs.length ? `${subs.length} subdomains found in certificate logs${subs.length > 200 ? " (showing 200)" : ""}.` : "No subdomains found in the certificates checked.", list(subs.slice(0, 200), "Subdomains"), rows([["Source", `${source} (may not include every certificate)`]]));
  },

  spf: async ({ domain }) => {
    const name = cleanDomain(domain);
    const s = await spfChecks(name);
    return result(worst(s.items), s.found.length ? "SPF checked." : `${name} has no SPF record.`, checks(s.items), pre(s.found.join("\n"), "Record"));
  },
  dmarc: async ({ domain }) => {
    const name = cleanDomain(domain);
    const d = await dmarcChecks(name);
    return result(worst(d.items), d.found.length ? "DMARC checked." : `${name} has no DMARC record.`, checks(d.items), pre(d.found.join("\n"), "Record"));
  },
  dkim: async ({ domain, selector }) => {
    const name = cleanDomain(domain);
    const sel = String(selector || "").trim().toLowerCase();
    if (sel && !/^[a-z0-9._-]{1,63}$/.test(sel)) throw new UserError("A selector uses letters, numbers, dots and dashes.");
    const found = await dkimFind(name, sel);
    if (!found.length) return result("warn", sel ? `No DKIM key at selector “${sel}”.` : "No key found under common selectors. Enter your provider's selector to be sure.");
    const live = found.filter((f) => !f.revoked);
    return result(live.length ? "good" : "warn", live.length ? `DKIM key found (selector ${live.map((f) => f.s).join(", ")}).` : "Only empty (revoked) keys were found.", ...found.map((f) => pre(f.rec, `${f.s}._domainkey.${name}${f.revoked ? " (revoked)" : ""}`)));
  },
  deliverability: async ({ domain }) => {
    const name = cleanDomain(domain);
    const [{ mx, nullMx }, s, d, k] = await Promise.all([mailHosts(name), spfChecks(name), dmarcChecks(name), dkimFind(name)]);
    const items: CheckInput[] = [
      mx.length && !nullMx ? [true, "Mail servers (MX) are set"] : [false, "No mail servers (MX)"],
      ...s.items, ...d.items,
      k.some((x) => !x.revoked) ? [true, "DKIM key found"] : ["warn", "No DKIM key under common selectors", "Use the DKIM checker with your selector."],
    ];
    if (mx.length && !nullMx) {
      const [ip] = await query(mx[0].exchange, "A").catch(() => [] as string[]);
      if (ip) {
        const hits = await dnsbl(ip);
        items.push(hits.some((h) => h && h[0] === false) ? [false, "Incoming mail server is on a block list", ip] : hits.some((h) => h && h[0] === true) ? [true, "Incoming mail server not found on block lists checked"] : ["warn", "Block lists couldn't be checked"]);
      }
    }
    return result(worst(items), `${items.filter((i) => i && i[0] === true).length} of ${items.length} checks passed for ${name}.`, checks(items));
  },
  "email-validator": async ({ email }): Promise<Result> => {
    const p = parseEmail(email);
    if (!p) return result("bad", "That address isn't written correctly.", checks([[false, "Format", "Expected something like name@example.com."]]));
    const { mx, nullMx } = await mailHosts(p.domain);
    const hasA = !mx.length && (await query(p.domain, "A")).length > 0;
    const items: CheckInput[] = [
      [true, "Format looks right"],
      nullMx ? [false, "Domain refuses all email"] : mx.length ? [true, "Domain has mail servers"] : hasA ? ["warn", "No MX record", "Mail may still be tried at the website address."] : [false, "Domain can't receive email"],
      isDisposable(p.domain) ? ["warn", "Known throwaway email service"] : [true, "Not a known throwaway service"],
    ];
    return result(worst(items), worst(items) === "bad" ? "This address can't receive email." : "The address looks usable. Whether the mailbox exists can't be checked.", checks(items));
  },
  "disposable-email": async ({ email }) => {
    const p = parseEmail(email);
    if (!p) throw new UserError("Enter an email address such as name@example.com.");
    return isDisposable(p.domain) ? result("warn", `${p.domain} is a known throwaway email service.`) : result("good", `${p.domain} is not on our list of throwaway services.`);
  },
  blacklist: async ({ host }) => {
    const ip = (await resolvePublic(cleanHost(host))).find((a) => isIP(a) === 4);
    if (!ip) throw new UserError("Block lists here need an IPv4 address, and this host has none.");
    const items = await dnsbl(ip);
    const listed = items.filter((i) => i && i[0] === false).length, ok = items.filter((i) => i && i[0] === true).length;
    return result(listed ? "bad" : ok ? "good" : "warn", listed ? `${ip} is on ${listed} list${listed > 1 ? "s" : ""}.` : ok ? `${ip} is not on the ${ok} list${ok > 1 ? "s" : ""} that could be checked.` : "None of the lists could be checked from this server.", checks(items));
  },
};

export function reverseName(ip: string) {
  if (isIP(ip) === 4) return `${ip.split(".").reverse().join(".")}.in-addr.arpa`;
  const [head, tail = ""] = ip.split("::");
  const left = head ? head.split(":") : [], right = tail ? tail.split(":") : [];
  const groups = [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return `${groups.map((g) => g.padStart(4, "0")).join("").split("").reverse().join(".")}.ip6.arpa`;
}
