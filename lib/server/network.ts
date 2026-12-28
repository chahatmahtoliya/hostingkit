// Reachability, ports, IP information, certificates and mail-server connections.
import { connect, isIP } from "node:net";
import { connect as tlsConnect } from "node:tls";
import { UserError, result, rows, table, checks, list, pre, worst, ms, day, daysUntil, type CheckInput } from "../result";
import { cleanDomain, cleanHost, cleanUrl, resolvePublic, isPublicIp, query, apiJson, get, explain, tryPort, inBatches } from "./net";
import { reverseName } from "./domain";
import { readChain } from "./tls";
import type { Handlers } from "./types";

const PORTS: Record<number, string> = { 21: "FTP", 22: "SSH", 25: "Mail (SMTP)", 53: "DNS", 80: "Web (HTTP)", 110: "POP3", 143: "IMAP", 443: "Secure web (HTTPS)", 465: "Secure mail", 587: "Mail submission", 993: "Secure IMAP", 995: "Secure POP3", 3306: "MySQL database", 3389: "Remote Desktop", 5432: "PostgreSQL database", 6379: "Redis", 8080: "Alternative web", 8443: "Alternative secure web", 27017: "MongoDB" };
const RISKY = [21, 3306, 3389, 5432, 6379, 27017];
const SOCKET_NOTE = "Servers behind Cloudflare can't be port-tested from here, and port 25 is blocked.";

const ipInput = (ip: unknown) => {
  const a = String(ip || "").trim();
  if (!isIP(a) || !isPublicIp(a)) throw new UserError("Enter a public IP address such as 8.8.8.8.");
  return a;
};
export async function ipInfo(ip: string) {
  const j = await apiJson(`https://ipwho.is/${encodeURIComponent(ip)}`);
  if (!j.success) throw new UserError(j.message || "No information is available for that address.");
  return j;
}
/** IPv4 first: it is what most visitors and these checks can reach. */
const firstAddress = async (host: string) => (await resolvePublic(host))[0];

/* ---------- certificates ---------- */
type Cert = { subject: string; issuer: string; from: string; to: string; names: string; nameMatches: boolean; trusted: boolean | "warn"; source: string };
const part = (dn: string, key: string) => dn.split("\n").find((l) => l.startsWith(`${key}=`))?.slice(key.length + 1);

export async function certificate(domain: string): Promise<Cert> {
  const address = await firstAddress(domain);
  const chain = await readChain(address, domain);
  // A normal request fails when the certificate isn't trusted, which tells us about the chain.
  // If the request fails for another reason (such as a timeout), trust is unknown, not fine.
  let trusted: boolean | "warn" = true;
  try { await get(`https://${domain}/`, { method: "HEAD", redirects: 0, maxBytes: 0 }); }
  catch (e) { trusted = /certificate/i.test(explain(e)) ? false : "warn"; }
  if (chain) {
    const leaf = chain[0];
    return {
      subject: part(leaf.subject, "CN") || domain, issuer: [part(leaf.issuer, "O"), part(leaf.issuer, "CN")].filter(Boolean).join(", "),
      from: leaf.validFrom, to: leaf.validTo, names: (leaf.subjectAltName || "").replace(/DNS:/g, ""),
      nameMatches: Boolean(leaf.checkHost(domain)),
      // Expired and self-signed certificates are untrusted whatever the request said.
      trusted: +new Date(leaf.validTo) < Date.now() || leaf.subject === leaf.issuer || !leaf.checkHost(domain) ? false : trusted, source: "Read from the server",
    };
  }
  // Fallback: the public certificate transparency log. It lists certificates issued, not the one installed.
  const log = await apiJson<{ dns_names: string[]; not_before: string; not_after: string; issuer?: { friendly_name?: string; name?: string } }[]>(
    `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}&expand=dns_names&expand=issuer`);
  const latest = log.filter((c) => +new Date(c.not_before) <= Date.now()).sort((a, b) => +new Date(b.not_after) - +new Date(a.not_after))[0];
  if (!latest) throw new UserError(`The certificate for ${domain} couldn't be read from here.`);
  return {
    subject: latest.dns_names[0], issuer: latest.issuer?.friendly_name || latest.issuer?.name || "Unknown",
    from: latest.not_before, to: latest.not_after, names: latest.dns_names.join(", "),
    nameMatches: true, trusted, source: "Public certificate log (newest issued certificate, which may differ from the installed one)",
  };
}
/* ---------- mail submission servers ---------- */
function smtp(address: string, name: string, port: number): Promise<{ ok: boolean; error?: string; log: string[]; starttls: boolean }> {
  return new Promise((resolve) => {
    const log: string[] = [];
    let buf = "", step = 0, starttls = false, settled = false;
    // Encrypted connections are opened by name: Cloudflare's runtime can't verify them by IP address.
    // The name's addresses were already checked as public.
    const s = port === 465 ? tlsConnect({ host: name, port, servername: name }) : connect({ host: address, port });
    const done = (ok: boolean, error?: string) => { if (settled) return; settled = true; clearTimeout(timer); s.destroy(); resolve({ ok, error, log, starttls }); };
    const timer = setTimeout(() => done(step > 1, "The server didn't reply in time."), 8000);
    s.on("error", (e) => done(false, explain(e)));
    s.on("close", () => done(step > 1, "The server closed the connection."));
    s.on("data", (c: Buffer) => {
      buf += c.toString();
      if (buf.length > 5000) return done(false, "The reply was too long.");
      if (!/^\d{3} .*\r?\n$/m.test(buf)) return;
      const reply = buf.trim(); buf = "";
      log.push(reply);
      if (step === 0) { if (!reply.startsWith("220")) return done(false, "The server didn't send a welcome greeting."); step = 1; log.push("> EHLO tools.invalid"); s.write("EHLO tools.invalid\r\n"); }
      else if (step === 1) { starttls = /STARTTLS/i.test(reply); step = 2; log.push("> QUIT"); s.write("QUIT\r\n"); }
      else done(true);
    });
  });
}

export const networkTools: Handlers = {
  "website-down": async ({ url }) => {
    const u = cleanUrl(url);
    await resolvePublic(u.hostname);
    try {
      const r = await get(u, { maxBytes: 1000 });
      const up = r.status < 500;
      return result(r.status < 400 ? "good" : up ? "warn" : "bad", up ? `${u.hostname} is responding${r.status >= 400 ? `, but answered with error ${r.status}` : ""}.` : `${u.hostname} is reachable but reports a server fault (${r.status}).`, rows([["Status", `${r.status} ${r.statusText}`], ["Final address", r.url], ["Response time", ms(r.firstByte)]]));
    } catch (e) {
      return result("bad", `${u.hostname} did not respond from here.`, rows([["Reason", explain(e)]]));
    }
  },
  ping: async ({ host }) => {
    const address = await firstAddress(cleanHost(host));
    for (const port of [443, 80]) {
      const times: number[] = [];
      for (let i = 0; i < 4; i++) {
        const p = await tryPort(address, port, 4000);
        if (!p.open) break;
        times.push(p.time);
      }
      if (times.length) return result(times.length === 4 ? "good" : "warn", `${times.length} of 4 connection attempts to port ${port} succeeded.`, rows([["Address", address], ["Fastest", ms(Math.min(...times))], ["Average", ms(times.reduce((a, b) => a + b, 0) / times.length)], ["Slowest", ms(Math.max(...times))], ["Method", "TCP connection time (not an ICMP ping)"]]));
    }
    return result("bad", "Web ports 443 and 80 didn't answer.", rows([["Address", address], ["Note", SOCKET_NOTE]]));
  },
  "port-check": async ({ host, port }) => {
    const h = cleanHost(host);
    const n = Number(port);
    if (!Number.isInteger(n) || n < 1 || n > 65535) throw new UserError("Enter a port from 1 to 65535.");
    if (n === 25) throw new UserError("Port 25 can't be tested from this hosting platform.");
    const address = await firstAddress(h);
    const p = await tryPort(address, n, 5000);
    return result(p.open ? "good" : "bad", `Port ${n} on ${h} is ${p.open ? "open" : "closed or filtered"}.`, rows([["Address", address], ["Usual use", PORTS[n]], ["Connect time", p.open ? ms(p.time) : undefined], ["Note", p.open ? undefined : SOCKET_NOTE]]));
  },
  "open-ports": async ({ host }) => {
    const address = await firstAddress(cleanHost(host));
    const found = await inBatches(Object.keys(PORTS).map(Number).filter((p) => p !== 25), 5, async (p) => [p, (await tryPort(address, p, 2500)).open] as const);
    const open = found.filter((f) => f[1]);
    const risky = open.filter(([p]) => RISKY.includes(p));
    return result(risky.length ? "warn" : "info", `${open.length} of ${found.length} common ports are open.${risky.length ? " Some usually shouldn't be public." : ""}`, table(["Port", "Usual use", "State"], found.map(([p, o]) => [p, PORTS[p], o ? (RISKY.includes(p) ? "Open (review this)" : "Open") : "Closed or filtered"])), rows([["Address", address], ["Note", SOCKET_NOTE]]));
  },
  "ip-lookup": async ({ ip }) => {
    const a = ipInput(ip);
    const [j, names] = await Promise.all([ipInfo(a), query(reverseName(a), "PTR").catch(() => [] as string[])]);
    return result("good", `${a} belongs to ${j.connection?.org || j.connection?.isp || "an unknown network"}.`, rows([["Type", j.type], ["Organisation", j.connection?.org], ["Internet provider", j.connection?.isp], ["Network number (ASN)", j.connection?.asn], ["Country", j.country], ["Reverse DNS", names.join(", ")], ["Source", "ipwho.is"]]));
  },
  "ip-location": async ({ ip }) => {
    const j = await ipInfo(ipInput(ip));
    return result("good", `Approximate location: ${[j.city, j.region, j.country].filter(Boolean).join(", ")}.`, rows([["City", j.city], ["Region", j.region], ["Country", j.country], ["Continent", j.continent], ["Latitude, longitude", j.latitude !== undefined ? `${j.latitude}, ${j.longitude}` : undefined], ["Time zone", j.timezone?.id], ["Source", "ipwho.is (estimate)"]]));
  },
  "hosting-checker": async ({ domain }) => {
    const name = cleanDomain(domain);
    const address = await firstAddress(name);
    const [j, ns, cname] = await Promise.all([ipInfo(address), query(name, "NS").catch(() => [] as string[]), query(name, "CNAME").catch(() => [] as string[])]);
    return result("good", `${name} is served from the network of ${j.connection?.org || j.connection?.isp}.`, rows([["IP address", address], ["Organisation", j.connection?.org], ["Provider", j.connection?.isp], ["Network number (ASN)", j.connection?.asn], ["Server country", j.country], ["Alias (CNAME)", cname.join(", ")], ["DNS managed by", ns.join(", ")]]));
  },
  "reverse-ip": async ({ host }) => {
    const address = await firstAddress(cleanHost(host));
    let text: string;
    try { text = await (await fetch(`https://api.hackertarget.com/reverseiplookup/?q=${encodeURIComponent(address)}`, { signal: AbortSignal.timeout(20000) })).text(); }
    catch { throw new UserError("The lookup service didn't respond. Try again later."); }
    if (/api count exceeded/i.test(text)) throw new UserError("Today's free lookup limit is used up. Try again tomorrow.");
    if (/no dns a records|no records found/i.test(text)) return result("info", `No other domains are recorded for ${address}.`);
    if (/^error/i.test(text)) throw new UserError("The lookup service couldn't handle that address.");
    const names = text.split("\n").map((s) => s.trim()).filter(Boolean);
    return result("good", `${names.length} names recorded on ${address}${names.length > 200 ? " (showing 200)" : ""}.`, list(names.slice(0, 200), "Domains"), rows([["Source", "HackerTarget"]]));
  },
  "ssl-check": async ({ domain }) => {
    const name = cleanDomain(domain);
    const c = await certificate(name);
    const left = daysUntil(c.to);
    const items: CheckInput[] = [
      [c.trusted, c.trusted === true ? "No trust problem found" : c.trusted ? "Trust couldn't be verified" : "Not trusted", c.trusted === true ? "" : c.trusted ? "The test connection didn't finish. Try again." : "Browsers will show a warning."],
      [c.nameMatches, c.nameMatches ? `Covers ${name}` : `Doesn't cover ${name}`],
      [left < 0 ? false : left < 14 ? "warn" : true, left < 0 ? "Expired" : `${left} days left`],
    ];
    return result(worst(items), worst(items) === "good" ? `The certificate for ${name} looks healthy.` : `The certificate for ${name} needs attention.`, checks(items), rows([["Issued to", c.subject], ["Issued by", c.issuer], ["Valid from", day(c.from)], ["Valid until", day(c.to)], ["Names covered", c.names], ["How it was checked", c.source]]));
  },
  "ssl-expiry": async ({ domain }) => {
    const name = cleanDomain(domain);
    const c = await certificate(name);
    const left = daysUntil(c.to);
    const bad = left < 0 || c.trusted === false || !c.nameMatches;
    return result(bad ? "bad" : left < 14 ? "warn" : "good", left < 0 ? `The certificate expired ${-left} days ago.` : `The certificate expires in ${left} days.${bad ? " It also has a trust problem: run the SSL Certificate Checker." : ""}`, rows([["Expiry date", day(c.to)], ["Issued by", c.issuer], ["How it was checked", c.source]]));
  },
  "https-check": async ({ domain }) => {
    const name = cleanDomain(domain);
    await resolvePublic(name);
    const attempt = (u: string) => get(u, { maxBytes: 1000 }).then((r) => ({ r, e: undefined }), (e: unknown) => ({ r: undefined, e }));
    const [secure, plain] = await Promise.all([attempt(`https://${name}/`), attempt(`http://${name}/`)]);
    const items: CheckInput[] = [
      secure.r ? [secure.r.url.startsWith("https:"), secure.r.url.startsWith("https:") ? "Secure version loads" : "Secure version sends visitors to the insecure one"] : [false, "Secure version fails", explain(secure.e)],
      plain.r ? [plain.r.url.startsWith("https:"), plain.r.url.startsWith("https:") ? "Insecure visits are redirected to HTTPS" : "Insecure visits are not redirected"] : ["warn", "Plain HTTP didn't answer", explain(plain.e)],
      secure.r ? (secure.r.headers.get("strict-transport-security") ? [true, "HSTS is on"] : ["warn", "HSTS is not set", "HSTS tells browsers to always use HTTPS."]) : null,
    ];
    return result(worst(items), worst(items) === "good" ? "HTTPS is set up well." : "HTTPS setup can be improved.", checks(items));
  },
  "smtp-test": async ({ host }) => {
    const name = cleanDomain(host);
    const address = await firstAddress(name);
    const tries = await Promise.all([587, 465].map(async (port) => ({ port, ...(await smtp(address, name, port)) })));
    const ok = tries.filter((t) => t.ok);
    const items: CheckInput[] = tries.map((t) => (t.ok ? [true, `Port ${t.port} answers`, t.port === 587 ? (t.starttls ? "Offers STARTTLS encryption." : "Does not offer STARTTLS.") : "Encrypted from the start."] : [ok.length ? "warn" : false, `Port ${t.port} did not complete`, t.error]));
    return result(ok.length ? "good" : "bad", ok.length ? `${name} accepts connections for sending mail.` : `${name} didn't answer on the mail sending ports. Enter your outgoing (SMTP) server, such as smtp.gmail.com.`, checks(items), pre(ok[0]?.log.join("\n"), "Conversation"));
  },
};
