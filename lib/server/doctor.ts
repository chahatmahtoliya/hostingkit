// "Why isn't my site working?": checks the chain in order and names the first thing that is broken.
import { result, rows, checks, list, ms, day, daysUntil, worst, type CheckInput, type Result, type Trip } from "../result";
import { cleanDomain, query, get, resolvePublic, tryPort, explain, type Page } from "./net";
import { registrable, registration } from "./domain";
import { certificate, ipInfo } from "./network";
import { seenSetup } from "./setup";
import type { Handlers } from "./types";

type Attempt = { page?: Page; error?: string };
const attempt = (url: string): Promise<Attempt> => get(url, { maxBytes: 20_000 }).then((page) => ({ page }), (e) => ({ error: explain(e) }));

export const doctorTools: Handlers = {
  "site-doctor": async ({ domain }) => {
    const name = cleanDomain(domain);
    const steps: CheckInput[] = [];
    // The fixes for each fault are in lib/advice.ts, matched by the words of the check.
    const report = (status: Result["status"], summary: string, extra?: [string, unknown][], trips?: Trip[]) =>
      result(status, summary, trips?.length ? { title: "Where each form of your address leads", trips } : null, checks(steps), extra ? rows(extra, "What we found") : null,
        status !== "warn" && list(["Open it in a private window, or clear your browser cache.", "Try it on mobile data instead of your Wi-Fi.", "If it works there, the problem is on your device or network, not the website."], "If it still fails only for you"));

    // 1. Does the name lead anywhere?
    const [a, aaaa] = await Promise.all([query(name, "A"), query(name, "AAAA").catch(() => [] as string[])]);
    if (!a.length && !aaaa.length) {
      const [reg, ns] = await Promise.all([registration(name).catch(() => null), query(name, "NS").catch(() => [] as string[])]);
      if (reg && !reg.found) {
        steps.push([false, "The domain is not registered"]);
        return report("bad", `${name} doesn't seem to be registered.`);
      }
      if (reg?.expires && daysUntil(reg.expires) < 0) {
        steps.push([false, `The domain expired on ${day(reg.expires)}`]);
        return report("bad", `${name} has expired.`, [["Registrar", reg.registrar], ["Expired on", day(reg.expires)]]);
      }
      steps.push([false, "The name has no server address (no A or AAAA record)"]);
      return report("bad", `${name} doesn't point to any server.`, [["Nameservers", ns.join(", ") || "None found"]]);
    }
    steps.push([true, "The name leads to a server", [...a, ...aaaa].slice(0, 4).join(", ")]);
    const [address] = await resolvePublic(name); // refuses private addresses

    // 2. Does the website answer?
    const [secure, plain] = await Promise.all([attempt(`https://${name}/`), attempt(`http://${name}/`)]);
    if (!secure.page) {
      if (/loop|too many redirects/i.test(secure.error!)) {
        steps.push([false, "The site redirects in circles"]);
        return report("bad", `${name} is stuck in a redirect loop.`);
      }
      // A bad certificate can also show up as a timeout or dropped connection, so read it to be sure.
      const c = await certificate(name).catch(() => null);
      if (/certificate/i.test(secure.error!) || (c && (daysUntil(c.to) < 0 || !c.nameMatches || c.trusted === false))) {
        const why = !c ? "The certificate isn't trusted" : daysUntil(c.to) < 0 ? `The certificate expired on ${day(c.to)}` : !c.nameMatches ? `The certificate is not for ${name}` : "The certificate chain is incomplete or untrusted";
        steps.push([false, why, c ? `Issued for ${c.names || c.subject}` : "It may be expired, made for another name or incomplete"]);
        return report("bad", `${name} has a certificate problem, so browsers block it.`, c ? [["Issued to", c.names || c.subject], ["Issued by", c.issuer], ["Valid until", day(c.to)]] : undefined);
      }
      if (!plain.page) {
        const [p443, p80] = await Promise.all([tryPort(address, 443, 4000), tryPort(address, 80, 4000)]);
        const open = p443.open || p80.open;
        steps.push([false, open ? "The server accepts connections but sends no page" : "Nothing answers on web ports 80 or 443", secure.error]);
        return report("bad", `${name} points to a server that isn't answering.`, [["Server address", address]]);
      }
      steps.push([false, "The secure (https) version doesn't answer", secure.error]);
      return report("bad", `${name} works only without https.`);
    }

    // 3. Does it answer with a page or an error?
    const page = secure.page;
    if (page.status >= 400) {
      steps.push([true, "The secure version answers"], [false, `The server answers with error ${page.status}`]);
      return report("bad", `${name} is reachable but returns error ${page.status}.`, [["Address", page.url], ["Server software", seenSetup().server]]);
    }

    // 4. Things that break it for some visitors.
    const bare = registrable(name), other = name === bare ? `www.${bare}` : name === `www.${bare}` ? bare : "";
    const [secure2, plain2, cert, network] = await Promise.all([
      other ? attempt(`https://${other}/`) : null, other ? attempt(`http://${other}/`) : null,
      certificate(name).catch(() => null), ipInfo(address).catch(() => null),
    ]);
    const left = cert ? daysUntil(cert.to) : undefined;
    steps.push([true, "The secure version answers", cert?.source.startsWith("Read from") ? `Certificate valid until ${day(cert.to)}, ${left} days from now` : ""], [true, "The home page loads", `Status ${page.status} at ${page.url}`]);
    if (plain.page && !plain.page.url.startsWith("https:")) steps.push(["warn", "Visitors can stay on the insecure version", `http://${name} opens without moving to https`]);
    else if (plain.page) steps.push([true, "http visits are moved to https"]);
    if (other && !secure2!.page) steps.push(["warn", `${other} doesn't work`, secure2!.error]);
    else if (other) {
      const apart = new URL(secure2!.page!.url).hostname !== new URL(page.url).hostname;
      steps.push(apart ? ["warn", `${other} opens as a separate site`, "Both names show pages, and neither sends visitors to the other"] : [true, `${name} and ${other} lead to one address`, new URL(page.url).hostname]);
    }
    if (left !== undefined && left < 14 && cert!.source.startsWith("Read from")) steps.push(["warn", `The certificate expires in ${left} days`, "Automatic renewal may have failed"]);
    steps.push(page.firstByte > 1500 ? ["warn", `The server is slow to start answering (${ms(page.firstByte)})`, "Measured once from our server"] : [true, "The server answers quickly enough", `First answer after ${ms(page.firstByte)}`]);

    const trip = (from: string, a: Attempt | null): Trip | null => {
      if (!a) return null;
      if (!a.page) return { from, to: "", hops: 0, state: "bad", note: a.error || "No answer" };
      const { url, status, chain } = a.page, secureEnd = url.startsWith("https:");
      return { from, to: url, hops: chain.length - 1, state: status >= 400 ? "bad" : secureEnd ? "good" : "warn", note: status >= 400 ? `Error ${status}` : secureEnd ? "Secure" : "Not secure" };
    };
    const trips = [trip(`http://${name}`, plain), trip(`https://${name}`, secure), trip(`http://${other}`, plain2), trip(`https://${other}`, secure2)].filter((t) => !!t);
    // A secure address that shows its own copy of the site is not where visitors should end.
    const home = new URL(page.url).hostname;
    for (const t of trips) if (t.state === "good" && new URL(t.to).hostname !== home) Object.assign(t, { state: "warn", note: "Secure, but a second copy of the site" });
    const { server, cdn, app } = seenSetup();
    const n = steps.filter((s) => s && s[0] !== true).length;
    return report(worst(steps), n ? `${name} is up, but ${n === 1 ? "one thing needs" : `${n} things need`} fixing.` : `${name} is working, and every address form leads to one secure place.`, [
      ["Hosted on the network of", network?.connection?.org || network?.connection?.isp], ["Server country", network?.country], ["IP address", [...a, ...aaaa].slice(0, 4).join(", ")],
      ["Server software", server || page.headers.get("server")], ["In front of it", cdn], ["Website system", app], ["Certificate from", cert?.issuer], ["Time to first answer", ms(page.firstByte)],
    ], trips);
  },
};
