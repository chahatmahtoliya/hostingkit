// "Why isn't my site working?": checks the chain in order and names the first thing that is broken.
import { result, rows, checks, list, ms, day, daysUntil, type CheckInput, type Result } from "../result";
import { cleanDomain, query, get, resolvePublic, tryPort, explain, type Page } from "./net";
import { registration } from "./domain";
import { certificate } from "./network";
import type { Handlers } from "./types";

type Attempt = { page?: Page; error?: string };
const attempt = (url: string): Promise<Attempt> => get(url, { maxBytes: 20_000 }).then((page) => ({ page }), (e) => ({ error: explain(e) }));

export const doctorTools: Handlers = {
  "site-doctor": async ({ domain }) => {
    const name = cleanDomain(domain);
    const steps: CheckInput[] = [];
    const report = (status: Result["status"], summary: string, fix: string[], extra?: [string, unknown][]) =>
      result(status, summary, checks(steps, "What was checked, in order"), list(fix, "What to do"), extra ? rows(extra as [string, unknown][]) : null,
        list(["Open it in a private window, or clear your browser cache.", "Try it on mobile data instead of your Wi-Fi.", "If it works there, the problem is on your device or network, not the website."], "If it still fails only for you"));

    // 1. Does the name lead anywhere?
    const [a, aaaa] = await Promise.all([query(name, "A"), query(name, "AAAA").catch(() => [] as string[])]);
    if (!a.length && !aaaa.length) {
      const [reg, ns] = await Promise.all([registration(name).catch(() => null), query(name, "NS").catch(() => [] as string[])]);
      if (reg && !reg.found) {
        steps.push([false, "The domain is not registered"]);
        return report("bad", `${name} doesn't seem to be registered.`, ["Check the spelling.", "If it was yours, it may have expired. Contact the company you bought it from."]);
      }
      if (reg?.expires && daysUntil(reg.expires) < 0) {
        steps.push([false, `The domain expired on ${day(reg.expires)}`]);
        return report("bad", `${name} has expired.`, [`Renew it with ${reg.registrar || "your registrar"} as soon as possible.`]);
      }
      steps.push([false, "The name has no server address (no A or AAAA record)"]);
      return report("bad", `${name} doesn't point to any server.`, [ns.length ? "Add an A record with your server's IP address, or the CNAME your host gave you." : "Set the nameservers at your registrar to your DNS company's nameservers.", "After changing DNS, allow some time for it to spread."], [["Nameservers", ns.join(", ") || "None found"]]);
    }
    steps.push([true, "The name leads to a server", [...a, ...aaaa].slice(0, 4).join(", ")]);
    const [address] = await resolvePublic(name); // refuses private addresses

    // 2. Does the website answer?
    const [secure, plain] = await Promise.all([attempt(`https://${name}/`), attempt(`http://${name}/`)]);
    if (!secure.page) {
      if (/loop|too many redirects/i.test(secure.error!)) {
        steps.push([false, "The site redirects in circles"]);
        return report("bad", `${name} is stuck in a redirect loop.`, ["Remove one of the competing redirect rules (host panel, web server and CDN settings).", "If you use Cloudflare in front of your server, set SSL mode to “Full (strict)”."]);
      }
      // A bad certificate can also show up as a timeout or dropped connection, so read it to be sure.
      const c = await certificate(name).catch(() => null);
      if (/certificate/i.test(secure.error!) || (c && (daysUntil(c.to) < 0 || !c.nameMatches || c.trusted === false))) {
        const why = !c ? "The certificate isn't trusted" : daysUntil(c.to) < 0 ? `The certificate expired on ${day(c.to)}` : !c.nameMatches ? `The certificate is not for ${name}` : "The certificate chain is incomplete or untrusted";
        steps.push([false, why]);
        return report("bad", `${name} has a certificate problem, so browsers block it.`, ["Issue or renew the SSL certificate in your hosting panel (Let's Encrypt is free).", "Make sure it covers both the plain and www names.", "Turn on automatic renewal."]);
      }
      if (!plain.page) {
        const [p443, p80] = await Promise.all([tryPort(address, 443, 4000), tryPort(address, 80, 4000)]);
        const open = p443.open || p80.open;
        steps.push([false, open ? "The server accepts connections but sends no page" : "Nothing answers on web ports 80 or 443", secure.error]);
        return report("bad", `${name} points to a server that isn't answering.`, open ? ["Restart your web server or application and read its error log."] : ["Check the server is switched on and the web server is running.", "Allow ports 80 and 443 in the firewall.", "Confirm the DNS record has your server's current IP address."], [["Server address", address]]);
      }
      steps.push([false, "The secure (https) version doesn't answer", secure.error]);
      return report("bad", `${name} works only without https.`, ["Install an SSL certificate and open port 443."]);
    }
    steps.push([true, "The secure version answers"]);

    // 3. Does it answer with a page or an error?
    const page = secure.page;
    if (page.status >= 400) {
      steps.push([false, `The server answers with error ${page.status}`]);
      const fix = page.status >= 500 ? ["Read the application and web server error logs.", "Undo the last change or deployment.", "Check the database is running and environment variables are set."]
        : page.status === 404 ? ["Check files are in the right web folder.", "Check the web server points at your app, and routes are set up."]
        : page.status === 403 ? ["Check file permissions and that an index file exists.", "A firewall may be blocking automated visits, so also check in your browser."]
        : ["Look up this status code and check your web server settings."];
      return report("bad", `${name} is reachable but returns error ${page.status}.`, fix, [["Address", page.url]]);
    }
    steps.push([true, "The home page loads", `Status ${page.status} at ${page.url}`]);

    // 4. Things that break it for some visitors.
    const fix: string[] = [];
    if (plain.page && !plain.page.url.startsWith("https:")) { steps.push(["warn", "Visitors can stay on the insecure version"]); fix.push("Redirect all http visits to https."); }
    if (!name.startsWith("www.") && name.split(".").length === 2) {
      const www = await attempt(`https://www.${name}/`);
      if (!www.page) { steps.push(["warn", `www.${name} doesn't work`, www.error]); fix.push("Add a DNS record for www and include it in the certificate."); }
      else steps.push([true, `www.${name} also works`]);
    }
    if (page.firstByte > 1500) { steps.push(["warn", `The server is slow to start answering (${ms(page.firstByte)})`]); fix.push("Add caching, or move to a bigger or closer server."); }
    return report(fix.length ? "warn" : "good", fix.length ? `${name} loads, but some visitors may have trouble.` : `${name} is working from here.`, fix);
  },
};
