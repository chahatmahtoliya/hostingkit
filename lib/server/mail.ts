// Combined email reports and the two plain address lookups.
import { result, rows, table, checks, list, pre, worst, type CheckInput } from "../result";
import { cleanDomain, query } from "./net";
import { mailHosts, spfChecks, dmarcChecks, dkimFind, dnsbl, reverseName } from "./domain";
import type { Handlers } from "./types";

const none = () => [] as string[];
const has = async (name: string, start: RegExp) => (await query(name, "TXT").catch(none)).some((t) => start.test(t));

async function basics(domain: string) {
  const n = cleanDomain(domain);
  const [{ mx, nullMx }, spf, dmarc, keys] = await Promise.all([mailHosts(n), spfChecks(n), dmarcChecks(n), dkimFind(n)]);
  return { n, mx: nullMx ? [] : mx, spf, dmarc, dkim: keys.filter((k) => !k.revoked) };
}

function addresses(type: "A" | "AAAA", version: string): Handlers[string] {
  return async ({ domain }) => {
    const n = cleanDomain(domain);
    const found = await query(n, type);
    if (!found.length) return result(type === "A" ? "warn" : "info", `${n} has no ${type} record, so it has no ${version} address here.`);
    return result("good", `${n} has ${found.length} ${version} address${found.length === 1 ? "" : "es"}.`, table(["Name", `${version} address`], found.map((ip) => [n, ip])));
  };
}

export const mailTools: Handlers = {
  "a-lookup": addresses("A", "IPv4"),
  "aaaa-lookup": addresses("AAAA", "IPv6"),

  "email-health": async ({ domain }) => {
    const { n, mx, spf, dmarc, dkim } = await basics(domain!);
    const receive: CheckInput[] = [mx.length ? [true, `${mx.length} mail server${mx.length === 1 ? "" : "s"} listed (MX)`] : [false, "No mail servers (MX)", "Add the MX records your email provider gives you."]];
    const servers: string[][] = [];
    const reputation: CheckInput[] = [];
    // The first few servers are enough, and keep the number of lookups small.
    for (const [i, { exchange }] of mx.slice(0, 3).entries()) {
      const [ip] = await query(exchange, "A").catch(none);
      if (!ip) { receive.push([false, `${exchange} has no address`]); continue; }
      const [name] = await query(reverseName(ip), "PTR").catch(none);
      servers.push([exchange, ip, name?.replace(/\.$/, "") || "none"]);
      if (i === 0) {
        receive.push(name ? [true, "Main mail server has a reverse DNS name"] : ["warn", "Main mail server has no reverse DNS name"]);
        reputation.push(...(await dnsbl(ip)));
      }
    }
    const sending: CheckInput[] = [...spf.items, dkim.length ? [true, `DKIM key found (${dkim.map((k) => k.s).slice(0, 3).join(", ")})`] : ["warn", "No DKIM key under common selectors", "Use the DKIM checker with your selector."], ...dmarc.items];
    const [sts, rpt, bimi] = await Promise.all([has(`_mta-sts.${n}`, /^v=STSv1/i), has(`_smtp._tls.${n}`, /^v=TLSRPTv1/i), has(`default._bimi.${n}`, /^v=BIMI1/i)]);
    // Extras are optional, so their absence never counts as a fault.
    const extras = [["MTA-STS (insists on encrypted delivery)", sts], ["TLS-RPT (reports failed encrypted delivery)", rpt], ["BIMI (brand logo beside your mail)", bimi]].map(([what, on]) => [String(what), on ? "Set up" : "Not set up"]);
    const all = [...receive, ...sending, ...reputation];
    const count = (state: false | "warn") => all.filter((i) => i && i[0] === state).length;
    const bad = count(false), warn = count("warn");
    const todo = all.flatMap((i) => (i && i[0] === false ? [`${i[1]}${i[2] ? `: ${i[2]}` : ""}`] : []));
    return result(worst(all), bad ? `${bad} problem${bad === 1 ? "" : "s"} and ${warn} warning${warn === 1 ? "" : "s"} for ${n}.` : warn ? `No failures for ${n}, with ${warn} warning${warn === 1 ? "" : "s"}.` : `Email for ${n} looks healthy.`,
      list(todo, "Fix these first"), checks(receive, "Receiving mail"), checks(sending, "Proving mail is yours"), reputation.length ? checks(reputation, "Block lists (main mail server)") : null,
      table(["Mail server", "Address", "Reverse name"], servers, "Servers"), table(["Optional extra", "State"], extras, "Optional extras"));
  },

  "microsoft-sender": async ({ domain }) => {
    const { n, mx, spf, dmarc, dkim } = await basics(domain!);
    const spfOk = spf.found.length === 1 && !spf.items.some((i) => i && i[0] === false);
    const policy = dmarc.found.length === 1 ? dmarc.found[0].match(/;\s*p\s*=\s*(none|quarantine|reject)\b/i)?.[1] : undefined;
    const items: CheckInput[] = [
      [spfOk, spfOk ? "SPF record is usable" : "SPF is missing or broken", "It must also list every service that sends for you."],
      [dkim.length ? true : "warn", dkim.length ? "DKIM key found" : "No DKIM key under common selectors", dkim.length ? "" : "DKIM is required. Confirm with the DKIM checker and your selector."],
      [Boolean(policy), policy ? `DMARC is published (p=${policy.toLowerCase()})` : "A DMARC record with at least p=none is required"],
      [mx.length ? true : "warn", mx.length ? "The domain can receive replies and bounces" : "The domain can't receive replies"],
    ];
    const status = worst(items);
    return result(status, status === "good" ? "The DNS side of Microsoft's rules looks ready." : "Fix these before sending in bulk to Outlook, Hotmail or Live addresses.",
      checks(items), rows([["Who these rules apply to", "Domains sending over 5,000 emails a day to Outlook.com, Hotmail and Live addresses"]]),
      list(["Your From address must match (align with) the domain SPF or DKIM passes for", "Use a From or Reply-To address that really receives mail", "Give marketing mail an easy unsubscribe link", "Remove addresses that bounce"], "Check these yourself: DNS can't show them"),
      pre([...spf.found, ...dmarc.found].join("\n"), `Records found for ${n}`));
  },
};
