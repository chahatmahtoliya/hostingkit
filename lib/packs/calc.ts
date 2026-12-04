import { result, rows, table, UserError } from "../result";
import { tool, f, sel, opt, need, num, money, type Pack } from "./def";

const t = (id: string, name: string, inputs: Parameters<typeof tool>[3], text: Parameters<typeof tool>[4], fn: Parameters<typeof tool>[5]) => tool("calc", id, name, inputs, text, fn);
const n = (name: string, label: string, placeholder: string, extra = {}) => f(name, label, placeholder, { type: "number", ...extra });
const UNITS: Record<string, number> = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 };
const ZONES: Record<string, string> = { "India (IST)": "Asia/Kolkata", UTC: "UTC", "London": "Europe/London", "New York": "America/New_York", "Los Angeles": "America/Los_Angeles", "Dubai": "Asia/Dubai", "Singapore": "Asia/Singapore", "Tokyo": "Asia/Tokyo", "Berlin": "Europe/Berlin", "Sydney": "Australia/Sydney" };
const offset = (at: number, zone: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(at / 1000) * 1000;
};
const date = (v: string, what: string) => {
  const d = new Date(`${need(v, what)}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.trim()) || isNaN(+d) || d.toISOString().slice(0, 10) !== v.trim()) throw new UserError(`Choose ${what} as a real date.`);
  return d;
};

export const calcPack: Pack[] = [
  t("percentage-calculator", "Percentage Calculator", [n("a", "First number (A)", "20"), n("b", "Second number (B)", "250")],
    ["Answers the common percentage questions for two numbers.", "For discounts, growth and shares.", "Pick the line that matches your question.", "Mixing up “percent of” and “percent change” gives very wrong figures."],
    ({ a, b }) => {
      const x = num(a, "the first number", -1e15), y = num(b, "the second number", -1e15);
      return result("info", `${money(x)}% of ${money(y)} is ${money((x / 100) * y)}.`, rows([[`${money(x)} is what percent of ${money(y)}?`, y ? `${money((x / y) * 100)}%` : "Not possible when B is 0"], [`Change from ${money(x)} to ${money(y)}`, x ? `${money(((y - x) / Math.abs(x)) * 100)}%` : "Not possible when A is 0"]]));
    }),

  t("gst-calculator", "GST Calculator", [n("amount", "Amount in ₹", "1000"), n("rate", "GST rate %", "18", { value: "18" }), sel("mode", "The amount", ["Does not include GST", "Already includes GST"])],
    ["Adds GST to a price, or finds the GST inside it.", "Making quotes and bills for hosting or services.", "Check the correct rate for your goods or service. For sales within a state it is split into CGST and SGST.", "Quoting without GST by mistake means paying the tax out of your own profit."],
    ({ amount, rate, mode }) => {
      const a = num(amount, "the amount"), r = num(rate, "the rate", 0, 100);
      const base = mode === "Already includes GST" ? a / (1 + r / 100) : a, tax = (base * r) / 100;
      return result("info", `Total ₹${money(base + tax)}, of which GST is ₹${money(tax)}.`, rows([["Price before GST", `₹${money(base)}`], ["GST", `₹${money(tax)}`], ["CGST and SGST (same state)", `₹${money(tax / 2)} each`], ["Total", `₹${money(base + tax)}`]]));
    }),

  t("discount-calculator", "Discount Calculator", [n("price", "Original price", "2999"), n("off", "Discount %", "40"), n("extra", "Extra discount % (optional)", "10", opt)],
    ["Works out the final price after one or two discounts.", "Comparing offers.", "A second discount applies to the already reduced price, so 40% and 10% is not 50%.", "Stacked offers sound bigger than they are."],
    ({ price, off, extra }) => {
      const p = num(price, "the price"), final = p * (1 - num(off, "the discount", 0, 100) / 100) * (1 - (extra?.trim() ? num(extra, "the extra discount", 0, 100) : 0) / 100);
      return result("info", `Final price: ${money(final)}.`, rows([["You save", money(p - final)], ["Real total discount", `${p ? money(((p - final) / p) * 100) : 0}%`]]));
    }),

  t("renewal-cost-calculator", "Hosting and Domain Cost Calculator", [n("first", "First year price", "199"), n("renew", "Renewal price per year", "899"), n("years", "How many years", "3", { value: "3" })],
    ["Shows the real cost over several years.", "Before buying an offer with a low first price.", "Compare plans by the total, including renewals and tax.", "A cheap first year often renews at several times the price."],
    ({ first, renew, years }) => {
      const a = num(first, "the first year price"), b = num(renew, "the renewal price"), y = Math.floor(num(years, "the years", 1, 20));
      const total = a + b * (y - 1);
      return result("info", `${money(total)} over ${y} year${y === 1 ? "" : "s"}, about ${money(total / y)} a year.`, table(["Year", "Paid", "Total so far"], Array.from({ length: y }, (_, i) => [i + 1, money(i ? b : a), money(a + b * i)])));
    }),

  t("download-time-calculator", "Download and Upload Time Calculator", [n("size", "File size", "500"), sel("unit", "Size unit", ["MB", "GB", "TB", "KB"]), n("speed", "Speed in Mbps", "50")],
    ["Estimates how long a transfer takes.", "Planning backups or a site move.", "Mbps means megabits; 8 bits make 1 byte. Real transfers are usually slower.", "It tells you whether a backup or move fits in your quiet hours."],
    ({ size, unit, speed }) => {
      const secs = (num(size, "the size") * UNITS[unit] * 8) / (num(speed, "the speed", 0.001) * 1e6);
      const s = Math.ceil(secs), words = [[Math.floor(s / 86400), "day"], [Math.floor(s / 3600) % 24, "hour"], [Math.floor(s / 60) % 60, "minute"], [s % 60, "second"]].filter(([v]) => v).map(([v, w]) => `${v} ${w}${v === 1 ? "" : "s"}`).join(" ");
      return result("info", `About ${words || "0 seconds"} at full speed.`, rows([["Speed in megabytes per second", `${money(num(speed, "the speed") / 8)} MB/s`]]));
    }),

  t("data-unit-converter", "Data Size Converter", [n("value", "Amount", "1"), sel("unit", "Unit", Object.keys(UNITS))],
    ["Converts between KB, MB, GB and their 1024-based cousins.", "When a plan and your computer report different sizes.", "GB uses 1000s and GiB uses 1024s, which is why a disk can look smaller than sold.", "Knowing which is meant prevents running out of space you thought you had."],
    ({ value, unit }) => { const b = num(value, "the amount") * UNITS[unit]; return result("info", "Converted.", table(["Unit", "Value"], Object.entries(UNITS).map(([u, s]) => [u, (b / s).toLocaleString("en-US", { maximumSignificantDigits: 10 })]))); }),

  t("date-difference-calculator", "Days Between Dates Calculator", [f("from", "From", "", { type: "date" }), f("to", "To (empty means today)", "", { type: "date", optional: true })],
    ["Counts the days between two dates.", "For renewal and expiry deadlines.", "Weekdays count Monday to Friday and ignore holidays.", "Knowing exactly how many days are left stops a domain or certificate from lapsing."],
    ({ from, to }) => {
      const a = date(from, "the first date"), b = to?.trim() ? date(to, "the second date") : date(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), "today");
      const days = Math.round((+b - +a) / 864e5), size = Math.abs(days);
      if (size > 200_000) throw new UserError("Choose dates less than 500 years apart.");
      const start = Math.min(+a, +b);
      const work = Array.from({ length: size }, (_, i) => new Date(start + (i + 1) * 864e5).getUTCDay()).filter((d) => d !== 0 && d !== 6).length;
      return result("info", `${size} day${size === 1 ? "" : "s"}${days < 0 ? " (the second date is earlier)" : ""}.`, rows([["Weeks", `${Math.floor(size / 7)} weeks ${size % 7} days`], ["Weekdays", work]]));
    }),

  t("time-zone-converter", "Time Zone Converter", [f("when", "Date and time", "", { type: "datetime-local" }), sel("zone", "That time is in", Object.keys(ZONES))],
    ["Shows one moment in several time zones.", "Planning maintenance or reading server logs.", "Daylight saving is included.", "A maintenance window announced in the wrong zone takes your site down at peak time."],
    ({ when, zone }) => {
      const m = need(when, "a date and time").match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/);
      if (!m) throw new UserError("Choose a date and time.");
      const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]), z = ZONES[zone];
      const at = wall - offset(wall - offset(wall, z), z);
      return result("info", `Times for the moment you chose in ${zone}.`, table(["Place", "Date and time"], Object.entries(ZONES).map(([name, id]) => [name, new Intl.DateTimeFormat("en-GB", { timeZone: id, weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at)])));
    }),

  t("conversion-rate-calculator", "Conversion Rate Calculator", [n("visitors", "Visitors", "2000"), n("sales", "Orders or enquiries", "50"), n("value", "Average order value (optional)", "800", opt)],
    ["Shows what share of visitors bought or enquired.", "Judging a landing page or offer.", "Compare against your own earlier figures, with enough visitors to be meaningful.", "Improving this earns more without paying for more visitors."],
    ({ visitors, sales, value }) => {
      const v = num(visitors, "visitors", 1), s = num(sales, "orders", 0, v), avg = value?.trim() ? num(value, "the order value") : 0;
      return result("info", `Conversion rate: ${money((s / v) * 100)}%.`, rows([["Visitors per order", s ? money(v / s) : "No orders yet"], avg ? ["Revenue", money(s * avg)] : null, avg ? ["Revenue per visitor", money((s * avg) / v)] : null]));
    }),

  t("ad-cost-calculator", "Ad Cost Calculator (CPC, CPM, CTR)", [n("spend", "Money spent", "5000"), n("views", "Impressions (times shown)", "100000"), n("clicks", "Clicks", "1200"), n("sales", "Sales from the ads (optional)", "30", opt)],
    ["Works out what your adverts really cost per click, per thousand views and per sale.", "Checking an advertising report.", "CTR is clicks as a share of views. Compare cost per sale with your profit per sale.", "Clicks can look cheap while each sale costs more than it earns."],
    ({ spend, views, clicks, sales }) => {
      const s = num(spend, "the money spent"), v = num(views, "impressions", 1), c = num(clicks, "clicks", 0, v), x = sales?.trim() ? num(sales, "sales") : 0;
      return result("info", c ? `Each click cost ${money(s / c)}.` : "There were no clicks.", rows([["Click-through rate (CTR)", `${money((c / v) * 100)}%`], ["Cost per 1,000 views (CPM)", money((s / v) * 1000)], c ? ["Cost per click (CPC)", money(s / c)] : null, x ? ["Cost per sale", money(s / x)] : null]));
    }),

  t("profit-margin-calculator", "Profit Margin Calculator", [n("cost", "Your cost", "600"), n("price", "Selling price", "1000")],
    ["Shows profit, margin and markup.", "Pricing a product or a service such as web design.", "Margin is profit as a share of price; markup is profit as a share of cost.", "Treating markup as margin leads to prices that earn less than planned."],
    ({ cost, price }) => {
      const c = num(cost, "your cost"), p = num(price, "the selling price");
      return result(p > c ? "info" : "warn", p > c ? `Profit ${money(p - c)} on each sale.` : "At this price you don't make a profit.", rows([["Profit", money(p - c)], ["Margin", p ? `${money(((p - c) / p) * 100)}%` : "Not possible at price 0"], ["Markup", c ? `${money(((p - c) / c) * 100)}%` : "Not possible at cost 0"]]));
    }),
];
