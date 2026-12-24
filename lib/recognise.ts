// Works out what was pasted, so the right checks can run, and which stop of the route each check belongs to.
import { toolById } from "./catalog";

export type Check = { id: string; value: string };
export type Match = { kind: string; checks: Check[] };

// Typed commands such as "mx: gmail.com", as on MxToolbox.
const COMMANDS: Record<string, string> = {
  a: "a-lookup", aaaa: "aaaa-lookup", arin: "ip-block", asn: "asn-lookup", bimi: "bimi", blacklist: "blacklist", blocklist: "blacklist", cname: "cname-check", dkim: "dkim", dmarc: "dmarc", dns: "ns-health",
  domain: "email-health", http: "status-code", https: "https-check", "mta-sts": "mta-sts", mx: "mx-check", ping: "ping", ptr: "reverse-dns", smtp: "smtp-test", soa: "soa-lookup", spf: "spf", tcp: "port-check",
  tlsrpt: "tls-rpt", txt: "txt-check", whois: "whois", srv: "srv-lookup", dnskey: "dnskey-lookup", ds: "ds-lookup", loc: "loc-lookup", cert: "cert-lookup", ipseckey: "ipseckey-lookup", rrsig: "rrsig-lookup",
  nsec: "nsec-lookup", nsec3param: "nsec3param-lookup", llmstxt: "llms-txt", robotsai: "ai-robots",
};

export function recognise(raw: string): Match | null {
  const v = raw.trim();
  if (!v) return null;
  // Not "https://…", which is a page address rather than a command.
  const typed = v.match(/^([a-z0-9-]+):(?!\/\/)\s*(\S+)$/i);
  const command = typed?.[1].toLowerCase();
  if (typed && command && Object.hasOwn(COMMANDS, command)) return { kind: `the “${command}” command`, checks: [{ id: COMMANDS[command], value: typed[2] }] };
  const all = (ids: string[], value = v): Check[] => ids.map((id) => ({ id, value }));
  if (/^eyJ[\w-]+\.[\w-]+\.[\w-]*$/.test(v)) return { kind: "a login token (JWT)", checks: all(["jwt"]) };
  if (/^[[{]/.test(v)) return { kind: "JSON", checks: all(["json"]) };
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(v) || (/^[\da-f:]+$/i.test(v) && v.split(":").length > 2))
    return { kind: "an IP address", checks: all(["ip-lookup", "ip-location", "reverse-dns", "blacklist", "reverse-ip"]) };
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v))
    return { kind: "an email address", checks: [...all(["email-validator", "disposable-email"]), ...all(["mx-check", "deliverability"], v.split("@")[1])] };
  if (/^https?:\/\/\S+$/i.test(v)) return { kind: "a page address", checks: all(["status-code", "redirects", "response-time", "meta-tags", "security-headers", "page-size"]) };
  if (/^([a-z\d-]+\.)+[a-z]{2,}\/?$/i.test(v))
    return { kind: "a domain name", checks: all(["website-down", "ssl-check", "https-check", "dns-lookup", "dnssec", "caa-check", "ipv6-check", "whois", "domain-expiry", "hosting-checker", "response-time", "security-headers", "meta-tags", "deliverability"], v.replace(/\/$/, "")) };
  return null;
}

// The tool's first field takes the value; any dropdown keeps its first choice.
export function inputFor({ id, value }: Check) {
  const [first, ...rest] = toolById(id)!.inputs;
  // "tcp: example.com:443" carries both the host and the port.
  const port = id === "port-check" ? value.match(/^(.+):(\d{1,5})$/) : null;
  return Object.fromEntries([[first.name, port ? port[1] : value], ...rest.map((f) => [f.name, port && f.name === "port" ? port[2] : (f.options?.[0] ?? f.value ?? "")])]);
}

/** What a visitor passes through on the way to a site, in order. Email branches off DNS. */
export const STOPS = [["name", "Name"], ["dns", "DNS"], ["server", "Server"], ["padlock", "Padlock"], ["page", "Page"], ["email", "Email"]] as const;
export const STOP_OF: Record<string, string> = {
  whois: "name", "domain-expiry": "name",
  "dns-lookup": "dns", dnssec: "dns", "caa-check": "dns", "ipv6-check": "dns", "reverse-dns": "dns", "mx-check": "dns",
  "website-down": "server", "hosting-checker": "server", "response-time": "server", "status-code": "server", redirects: "server", "ip-lookup": "server", "ip-location": "server", blacklist: "server", "reverse-ip": "server",
  "ssl-check": "padlock", "https-check": "padlock", "security-headers": "padlock",
  "meta-tags": "page", "page-size": "page",
  deliverability: "email", "email-validator": "email", "disposable-email": "email",
};
