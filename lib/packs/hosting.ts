// Calculators for people about to buy or move hosting.
import { result, rows, table, checks, links, list, UserError } from "../result";
import { tool, f, sel, opt, need, num, money, type Pack } from "./def";

const t = (id: string, name: string, inputs: Parameters<typeof tool>[3], text: Parameters<typeof tool>[4], fn: Parameters<typeof tool>[5]) => tool("calc", id, name, inputs, text, fn);
const n = (name: string, label: string, placeholder: string, extra = {}) => f(name, label, placeholder, { type: "number", ...extra });
const months = (m: number) => (m % 12 ? `${m} month${m === 1 ? "" : "s"}` : `${m / 12} year${m === 12 ? "" : "s"}`);
const gb = (mb: number) => (mb >= 1024 ? `${+(mb / 1024).toFixed(1)} GB` : `${Math.round(mb)} MB`);

// Memory to set aside for each part, in MB. Planning figures, not measurements.
const DATABASES: Record<string, number> = { "No database here": 0, "Small (MySQL, MariaDB or Postgres)": 512, "Busy shop or app": 1536, "Large, over 2 GB of data": 4096 };
const PANELS: Record<string, number> = { "No panel": 0, "Light panel (CloudPanel, HestiaCP)": 512, "Plesk": 1024, "cPanel": 2048, "Coolify": 2048 };
const SIZES = [1, 2, 4, 8, 16, 32, 64, 128];

export const hostingPack: Pack[] = [
  t("hosting-true-cost", "Hosting Renewal Cost Calculator",
    [n("first", "Advertised price per month", "1.99"), n("term", "Months you pay for up front", "48", { value: "48" }), n("renew", "Renewal price per month", "10.99"), n("renewTerm", "Months in each renewal", "12", { value: "12" }), n("years", "Years you expect to keep it", "6", { value: "6" }), n("domain", "Domain renewal per year", "0", opt), n("tax", "GST or other tax %", "18", { value: "18" })],
    ["Shows what a hosting plan costs once the first offer ends, with tax and the domain included.", "Before you pay for a plan with a big discount, or when a renewal bill is higher than you expected.", "“You pay today” is the first bill. Compare hosts by the average per month over the whole period, not the advertised price. The renewal price is usually in small print under the plan, or in the cart. The domain is counted from year two, because many plans include the first year.", "The advertised price usually needs years of payment up front, and the price after that can be several times higher. Seeing both together is the only fair way to compare two hosts."],
    ({ first, term, renew, renewTerm, years, domain, tax }) => {
      const a = num(first, "the advertised price"), b = num(renew, "the renewal price");
      const m = Math.round(num(term, "the months paid up front", 1, 120)), r = Math.round(num(renewTerm, "the renewal months", 1, 120));
      const y = Math.round(num(years, "the years", 1, 15)), d = domain?.trim() ? num(domain, "the domain price") : 0, x = 1 + num(tax, "the tax", 0, 100) / 100;
      const span = y * 12, bills: [number, string, number][] = [[0, `Hosting, ${months(m)}`, a * m * x]];
      for (let at = m; at < span; at += r) bills.push([at, `Hosting renewal, ${months(r)}`, b * r * x]);
      if (d) for (let at = 12; at < span; at += 12) bills.push([at, "Domain renewal", d * x]);
      bills.sort((p, q) => p[0] - q[0]);
      const total = bills.reduce((s, [, , c]) => s + c, 0), covered = Math.max(m + Math.ceil(Math.max(0, span - m) / r) * r, span), avg = total / covered;
      let sum = 0;
      return result(b > a * 2 ? "warn" : "info", `You pay ${money(a * m * x)} today and ${money(total)} in all. ${avg > a * 1.05 ? `That averages ${money(avg)} a month, not ${money(a)}.` : `That averages ${money(avg)} a month.`}`,
        rows([["You pay today", money(a * m * x)], ["Total paid", money(total)], ["Average per month, with tax", money(avg)], a ? ["Renewal compared with the offer", `${money(b / a)} times the advertised price`] : null, ["First renewal", m >= span ? "After the period you entered" : `After ${months(m)}: ${money(b * r * x)}`], covered > span ? ["Paid up to", `${months(covered)}, because the last bill runs past ${months(span)}`] : null]),
        table(["When", "For", "Amount", "Total so far"], bills.slice(0, 60).map(([at, what, c]) => [at ? `After ${months(at)}` : "Today", what, money(c), money((sum += c))]), "Every bill"),
        links([["Why renewals cost more, and how to pay less", "/guides/hosting-renewal-prices"], ["Refund windows by host", "/guides/hosting-refund-policy"]], "Next"));
    }),

  t("vps-size-calculator", "VPS RAM Calculator",
    [n("workers", "PHP requests at the same time", "5", opt), n("workerMb", "Memory per PHP request (MB)", "80", { value: "80", ...opt }), n("apps", "Node or Python processes", "1", opt), n("appMb", "Memory per process (MB)", "200", { value: "200", ...opt }), sel("db", "Database on the same server", Object.keys(DATABASES)), sel("panel", "Control panel", Object.keys(PANELS)), n("game", "Game server memory (GB)", "0", opt), n("other", "Anything else (MB)", "0", opt), sel("build", "Do you build code on the server?", ["No", "Yes (npm run build, Docker build)"])],
    ["Adds up the memory your software needs and gives the VPS size to buy.", "Before buying a VPS, or when one keeps running out of memory.", "The parts table shows where the memory goes, so you can see what to move or drop before paying for a bigger plan. The database and panel figures are planning allowances. Replace the per-process figures with real ones from “ps” or “docker stats” when you can.", "When a server runs out of memory, Linux kills something to survive, and it is often the database. The site then shows a connection error even though nothing is wrong with it."],
    (v) => {
      const optional = (s: string | undefined, what: string, max: number) => (s?.trim() ? num(s, what, 0, max) : 0);
      const php = optional(v.workers, "the PHP requests", 2000) * optional(v.workerMb, "the memory per PHP request", 4096);
      const apps = optional(v.apps, "the processes", 1000), code = apps * optional(v.appMb, "the memory per process", 65536);
      const parts: [string, number][] = ([["Linux, SSH and web server", 400], ["PHP", php], ["Node or Python", code], ["Database", DATABASES[v.db] ?? 0], ["Control panel", PANELS[v.panel] ?? 0], ["Game server", optional(v.game, "the game server memory", 256) * 1024], ["Other", optional(v.other, "the other memory", 262144)]] as [string, number][]).filter(([, mb]) => mb > 0);
      if (parts.length === 1) throw new UserError("Enter at least one thing you plan to run.");
      const used = parts.reduce((s, [, mb]) => s + mb, 0), building = v.build?.startsWith("Yes"), peak = used + (building ? 1536 : 0), target = Math.max(used * 1.25, peak);
      const size = SIZES.find((s) => s * 1024 >= target);
      if (!size) return result("warn", `You need about ${gb(target)}, more than one VPS usually has.`, table(["Part", "Memory"], parts.map(([p, mb]) => [p, gb(mb)])), links([["See dedicated servers", "/providers/dedicated"], ["See cloud servers", "/providers/cloud"]]));
      return result("info", `Buy ${size} GB of RAM. Your software needs about ${gb(used)}.`,
        table(["Part", "Memory"], [...parts.map(([p, mb]) => [p, gb(mb)]), ["Total in normal use", gb(used)], ["With 25% spare", gb(used * 1.25)], ...(building ? [["Peak while building code", gb(peak)]] : [])], "Where the memory goes"),
        checks([
          [size * 1024 >= target * 1.15 ? true : "warn", "Room to grow", `${gb(size * 1024 - used)} left over in normal use.`],
          building && size <= 4 && ["warn", "Builds can be killed", "Add a swap file, or build in GitHub Actions and copy the result over. That can save you a plan size."],
          PANELS[v.panel] === 2048 && size <= 4 && ["warn", "The panel uses a large share", "On a small server a lighter panel, or none, leaves more for your site."],
        ]),
        links([["How to choose a VPS", "/guides/choose-a-vps"], ["Fix a server that runs out of memory", "/guides/vps-out-of-memory"], ["See VPS providers", "/providers/vps"]], "Next"));
    }),

  t("dns-cutover-planner", "Website Move Planner",
    [f("when", "When do you want to switch?", "", { type: "datetime-local" }), n("ttl", "Current TTL in seconds", "14400", { value: "14400" }), sel("change", "What will you change?", ["A or CNAME record", "Nameservers"]), sel("mail", "Is your email moving too?", ["No, only the website", "Yes, email moves as well"]), sel("shop", "Does the site take orders or sign-ups?", ["No", "Yes"])],
    ["Gives you a timetable for moving a website to a new host without downtime.", "A few days before you change host, nameservers or an A record.", "Times are in your device's time zone. Work down the table in order. Find your current TTL with the DNS Lookup tool; the planner uses it to say when the old address stops being remembered.", "Most downtime in a move comes from doing the right jobs in the wrong order, such as cancelling the old host while visitors are still being sent to it."],
    ({ when, ttl, change, mail, shop }) => {
      const at = new Date(need(when, "the switch time")).getTime();
      if (isNaN(at)) throw new UserError("Choose a real date and time.");
      const secs = num(ttl, "the TTL", 0, 604800), ns = change === "Nameservers", moving = mail.startsWith("Yes"), orders = shop === "Yes";
      const H = 36e5, lower = at - Math.max(secs * 1000 * 2, 24 * H), settle = at + (ns ? 48 * H : Math.max(H, 600e3));
      const fmt = (x: number) => new Date(x).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      const steps: [number, string][] = [
        [lower - 24 * H, "Copy files and database to the new host. Test it by pointing the domain at the new IP in your own hosts file."],
        [lower - 12 * H, ns ? "Recreate every DNS record at the new nameservers, above all MX, SPF, DKIM and DMARC. Compare old and new line by line." : "Write down the current records so you can go back."],
        [lower, ns ? "Lower the TTL of your records to 300 on the old nameservers. The nameserver change itself has a TTL set by the registry, which you can't lower." : "Lower the TTL of the record you will change to 300."],
        ...(moving ? [[at - 24 * H, "Create every mailbox at the new mail host and start copying old mail."] as [number, string]] : []),
        ...(orders ? [[at - 0.5 * H, "Put the old site in maintenance mode so no orders are lost between the two copies."] as [number, string]] : []),
        [at - 0.4 * H, "Copy the database and any new uploads one last time."],
        [at, ns ? "Change the nameservers at your registrar. On the old nameservers, also point the A record at the new host, so visitors using either set reach the same site." : "Change the record to the new host."],
        [at + 0.25 * H, "Turn on the SSL certificate at the new host, then test the home page, a form and a login."],
        ...(orders ? [[at + 0.5 * H, "Open the new shop and place a test order."] as [number, string]] : []),
        [settle, `Most visitors should now reach the new host.${moving ? " Copy mail once more to catch anything that arrived at the old server." : ""}`],
        [at + 72 * H, "Set the TTL back to 3600 or more."],
        [at + 14 * 24 * H, "Take a full backup of the old account, then cancel it."],
      ];
      const late = steps[0][0] < Date.now();
      return result(late ? "warn" : "info", late ? `That is too soon for a safe move with a TTL of ${money(secs)} seconds. The first job should already have started.` : `Start on ${fmt(steps[0][0])}. Switch on ${fmt(at)}.`,
        table(["When", "Do this"], steps.sort((a, b) => a[0] - b[0]).map(([x, what]) => [fmt(x), what]), "Your timetable"),
        list([ns ? "To go back: set the old nameservers again. This can take as long as the move did, so test well first." : "To go back: set the old record again. With a TTL of 300 most visitors return within minutes.", !moving && ns ? "Your email is not moving, so its MX records must be copied exactly or mail will stop." : "", "Don't delete anything at the old host before the last step."].filter(Boolean), "If something goes wrong"),
        links([["The full move, step by step", "/guides/move-website-no-downtime"], ["Find your current TTL", "/tools/dns-lookup"]], "Next"));
    }),
];
