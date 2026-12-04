// Record, network and email-policy lookups.
import { isIP } from "node:net";
import { UserError, result, rows, table, checks, list, pre, worst, day, type CheckInput } from "../result";
import { cleanDomain, cleanHost, cleanUrl, query, get, resolvePublic, apiJson, inBatches } from "./net";
import { reverseName, mailHosts, spfChecks, dmarcChecks, dkimFind } from "./domain";
import { robotsTxt, robotsBlocks } from "./web";
import type { Handlers } from "./types";

const txt = async (name: string, version: RegExp) => (await query(name, "TXT")).filter((t) => version.test(t));
const tag = (record: string, key: string) => record.match(new RegExp(`(?:^|;)\\s*${key}\\s*=\\s*([^;]*)`, "i"))?.[1]?.trim();

async function address(input: unknown) {
  const host = cleanHost(input);
  const found = await resolvePublic(host);
  return found.find((a) => isIP(a) === 4) ?? found[0];
}

const AI_BOTS: [string, string, string][] = [
  ["GPTBot", "OpenAI", "Training"], ["OAI-SearchBot", "OpenAI", "Search"], ["ChatGPT-User", "OpenAI", "Visits for a user"],
  ["ClaudeBot", "Anthropic", "Training"], ["Claude-SearchBot", "Anthropic", "Search"], ["Claude-User", "Anthropic", "Visits for a user"],
  ["Google-Extended", "Google", "AI training and answers"], ["PerplexityBot", "Perplexity", "Search"], ["CCBot", "Common Crawl", "Public web archive"],
  ["Applebot-Extended", "Apple", "Training"], ["Bytespider", "ByteDance", "Training"], ["meta-externalagent", "Meta", "Training"],
];

export const lookupTools: Handlers = {
  "srv-lookup": async ({ name }) => {
    const n = cleanDomain(name);
    const found = await query(n, "SRV");
    return result(found.length ? "good" : "info", found.length ? `Found ${found.length} SRV record${found.length > 1 ? "s" : ""} for ${n}.` : `${n} has no SRV records. Include the service, such as _sip._tcp.example.com.`,
      table(["Priority", "Weight", "Port", "Server"], found.map((r) => r.split(" "))));
  },
  "soa-lookup": async ({ domain }) => {
    const n = cleanDomain(domain);
    const [soa] = await query(n, "SOA");
    if (!soa) return result("info", `${n} has no SOA record of its own. Enter the main domain.`);
    const [primary, contact, serial, refresh, retry, expire, minimum] = soa.split(/\s+/);
    return result("good", `SOA record for ${n}.`, rows([["Main nameserver", primary.replace(/\.$/, "")], ["Contact (first dot means @)", contact.replace(/\.$/, "")], ["Version (serial)", serial], ["Refresh (seconds)", refresh], ["Retry (seconds)", retry], ["Expire (seconds)", expire], ["Minimum / negative cache (seconds)", minimum]]));
  },
  "bulk-dns": async ({ domains, type }) => {
    const kind = String(type);
    if (!["A", "AAAA", "MX", "NS", "TXT"].includes(kind)) throw new UserError("Choose a record type from the list.");
    const names = [...new Set(String(domains || "").split(/[\s,]+/).filter(Boolean))];
    if (!names.length) throw new UserError("Enter at least one domain.");
    if (names.length > 15) throw new UserError("Enter up to 15 domains at a time.");
    const out = await inBatches(names, 5, async (raw) => {
      try {
        const n = cleanDomain(raw);
        const found = await query(n, kind);
        return [n, found.join(", ") || "No record"];
      } catch (e) { return [raw, e instanceof UserError ? e.message : "Lookup failed"]; }
    });
    return result("info", `${kind} records for ${names.length} domain${names.length > 1 ? "s" : ""}.`, table(["Domain", `${kind} records`], out));
  },

  "asn-lookup": async ({ host }) => {
    const input = String(host || "").trim();
    const direct = input.match(/^as\s*(\d{1,10})$/i)?.[1];
    const named = async (asn: string) => (await query(`AS${asn}.asn.cymru.com`, "TXT"))[0]?.split("|").map((s) => s.trim());
    if (direct) {
      const info = await named(direct);
      if (!info) throw new UserError(`AS${direct} isn't a known network number.`);
      return result("good", `AS${direct} is ${info[4]}.`, rows([["Network name", info[4]], ["Country", info[1]], ["Registry", info[2]], ["Allocated", info[3]], ["Source", "Team Cymru"]]));
    }
    const ip = await address(input);
    const zone = reverseName(ip).replace(/\.in-addr\.arpa$/, ".origin.asn.cymru.com").replace(/\.ip6\.arpa$/, ".origin6.asn.cymru.com");
    const [first] = await query(zone, "TXT");
    if (!first) return result("info", `${ip} isn't announced by any network.`);
    const [asns, prefix, country, registry] = first.split("|").map((s) => s.trim());
    const asn = asns.split(" ")[0];
    const info = await named(asn);
    return result("good", `${ip} is in network AS${asn}${info ? ` (${info[4]})` : ""}.`, rows([["IP address", ip], ["Network number", `AS${asns.split(" ").join(", AS")}`], ["Network name", info?.[4]], ["Address range", prefix], ["Country", country], ["Registry", registry], ["Source", "Team Cymru"]]));
  },
  "ip-block": async ({ host }) => {
    const ip = await address(host);
    const j = await apiJson<any>(`https://rdap.org/ip/${encodeURIComponent(ip)}`);
    const find = (list: any[] = [], role: string): any => list.reduce((hit, e) => hit || (e.roles?.includes(role) ? e : find(e.entities, role)), undefined);
    const card = (e: any, key: string) => e?.vcardArray?.[1]?.find((v: any) => v[0] === key)?.[3];
    const abuse = find(j.entities, "abuse"), owner = find(j.entities, "registrant");
    return result("good", `${ip} belongs to the block ${j.name || j.handle}.`, rows([["Block name", j.name], ["First address", j.startAddress], ["Last address", j.endAddress], ["Range", j.cidr0_cidrs?.map((c: any) => `${c.v4prefix || c.v6prefix}/${c.length}`).join(", ")], ["Holder", card(owner, "fn")], ["Report abuse to", card(abuse, "email")], ["Country", j.country], ["Registered", day(j.events?.find((e: any) => e.eventAction === "registration")?.eventDate)], ["Source", "RDAP"]]));
  },

  bimi: async ({ domain }) => {
    const n = cleanDomain(domain);
    const [found, d] = await Promise.all([txt(`default._bimi.${n}`, /^v=BIMI1/i), dmarcChecks(n)]);
    const strict = /;\s*p\s*=\s*(quarantine|reject)/i.test(d.found[0] || "");
    const logo = found[0] && tag(found[0], "l"), mark = found[0] && tag(found[0], "a");
    const items: CheckInput[] = [
      [found.length === 1 ? true : "warn", found.length ? "BIMI record found" : "No BIMI record at default._bimi"],
      [strict ? true : false, strict ? "DMARC is strict enough" : "DMARC must be quarantine or reject first"],
      found.length ? [logo?.startsWith("https://") ? true : false, logo ? "Logo address is given" : "No logo address (l=)", logo] : null,
      found.length ? [mark ? true : "warn", mark ? "Mark certificate is given" : "No mark certificate: Gmail and some others won't show the logo", mark] : null,
    ];
    return result(found.length ? worst(items) : "info", found.length ? "BIMI checked." : `${n} has no BIMI record, so no brand logo is requested.`, checks(items), pre(found.join("\n"), "Record"));
  },
  "mta-sts": async ({ domain }) => {
    const n = cleanDomain(domain);
    const found = await txt(`_mta-sts.${n}`, /^v=STSv1/i);
    if (!found.length) return result("info", `${n} has no MTA-STS record. Incoming mail encryption isn't enforced this way.`);
    let policy = "";
    try {
      const r = await get(`https://mta-sts.${n}/.well-known/mta-sts.txt`, { maxBytes: 10_000, redirects: 0 });
      if (r.status === 200) policy = r.text;
    } catch { /* reported below */ }
    const mode = policy.match(/^\s*mode\s*:\s*(\w+)/im)?.[1]?.toLowerCase();
    const servers = [...policy.matchAll(/^\s*mx\s*:\s*(\S+)/gim)].map((m) => m[1].toLowerCase());
    const { mx } = await mailHosts(n);
    const outside = mx.map((m) => m.exchange.toLowerCase()).filter((h) => h && !servers.some((p) => (p.startsWith("*.") ? h.split(".").slice(1).join(".") === p.slice(2) : h === p)));
    const items: CheckInput[] = [
      [found.length === 1 ? true : false, found.length === 1 ? "MTA-STS record found" : "More than one MTA-STS record"],
      [mode ? true : false, mode ? "Policy file loads" : "Policy file is missing or unreadable", `https://mta-sts.${n}/.well-known/mta-sts.txt`],
      mode ? [mode === "enforce" ? true : "warn", `Mode is ${mode}`] : null,
      mode ? [outside.length ? false : true, outside.length ? "Some mail servers are missing from the policy" : "Policy lists your mail servers", outside.join(", ")] : null,
    ];
    return result(worst(items), "MTA-STS checked.", checks(items), pre(policy.slice(0, 2000), "Policy"), pre(found.join("\n"), "Record"));
  },
  "tls-rpt": async ({ domain }) => {
    const n = cleanDomain(domain);
    const found = await txt(`_smtp._tls.${n}`, /^v=TLSRPTv1/i);
    if (!found.length) return result("info", `${n} has no TLS-RPT record, so it receives no reports about failed encrypted delivery.`);
    const to = tag(found[0], "rua");
    const items: CheckInput[] = [
      [found.length === 1 ? true : false, found.length === 1 ? "TLS-RPT record found" : "More than one TLS-RPT record"],
      [to && /^(mailto:|https:\/\/)/i.test(to) ? true : false, to ? "Reports have a destination" : "No report destination (rua=)", to],
    ];
    return result(worst(items), "TLS-RPT checked.", checks(items), pre(found.join("\n"), "Record"));
  },
  "bulk-sender": async ({ domain }) => {
    const n = cleanDomain(domain);
    const [s, d, k, { mx, nullMx }] = await Promise.all([spfChecks(n), dmarcChecks(n), dkimFind(n), mailHosts(n)]);
    const dkim = k.some((x) => !x.revoked);
    const items: CheckInput[] = [
      [s.found.length === 1 ? true : false, s.found.length === 1 ? "SPF record is present" : "Exactly one SPF record is needed"],
      [dkim ? true : "warn", dkim ? "DKIM key found" : "No DKIM key under common selectors", dkim ? "" : "Confirm with the DKIM checker and your selector."],
      [d.found.length === 1 ? true : false, d.found.length === 1 ? "DMARC record is present" : "A DMARC record is needed"],
      [mx.length && !nullMx ? true : "warn", mx.length && !nullMx ? "The domain can receive replies (MX)" : "The domain can't receive replies"],
    ];
    const status = worst(items);
    return result(status, status === "good" ? "The DNS side of the bulk sender rules looks ready." : "Fix these before sending in bulk.", checks(items),
      list(["One-click unsubscribe in marketing mail", "Spam complaint rate kept under 0.3%", "The sending server has matching reverse DNS", "Mail is sent over an encrypted connection", "The From address uses the domain that SPF or DKIM passes for"], "Check these yourself: DNS can't show them"));
  },

  "llms-txt": async ({ url }) => {
    const at = `${cleanUrl(url).origin}/llms.txt`;
    const r = await get(at, { maxBytes: 200_000 });
    const good = r.status === 200 && !/^\s*</.test(r.text);
    if (!good) return result("info", "No llms.txt file was found. It is optional and only a proposed convention.", rows([["Looked at", at], ["Answer", r.status]]));
    return result("good", "llms.txt found.", rows([["Address", r.url], ["Size", `${r.size} bytes`]]), pre(r.text.slice(0, 5000), "File contents"));
  },
  "ai-robots": async ({ url }) => {
    const u = cleanUrl(url);
    const file = await robotsTxt(u.href);
    const named = (bot: string) => new RegExp(`^\\s*user-agent\\s*:\\s*${bot}\\s*(#.*)?$`, "im").test(file || "");
    const out = AI_BOTS.map(([bot, company, use]) => {
      const own = named(bot);
      const blocked = Boolean(file && robotsBlocks(file, "/", own ? bot.toLowerCase() : "*"));
      return [bot, company, use, blocked ? "Blocked" : "Allowed", own ? "Its own rule" : "General rule"];
    });
    const n = out.filter((r) => r[3] === "Blocked").length;
    return result("info", file === null ? "No robots.txt file, so every AI crawler is allowed." : `${n} of ${out.length} AI crawlers are asked to stay off the home page.`,
      table(["Crawler", "Company", "Used for", "Home page", "Decided by"], out), rows([["Remember", "robots.txt is a request. A crawler can ignore it."]]));
  },
};
