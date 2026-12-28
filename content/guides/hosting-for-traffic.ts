import type { Guide } from "../types";
const guide: Guide = {
  id: "hosting-for-traffic",
  topic: "buying",
  title: "How much traffic can your hosting handle?",
  seoTitle: "How Much Traffic Can Shared Hosting Handle? The Math",
  description: "Monthly visitors is the wrong number. Work out your busiest second, see what caching changes, and know when shared hosting stops being enough.",
  question: "What hosting do I need for 10,000 or 100,000 visitors a month?",
  answer: "**10,000 visits a month is easy for a small shared plan, and 100,000 is fine too if pages are cached.** What breaks hosting is many people in the same second on pages that can't be cached, like cart, login and search. So count your busiest minute, not the month. Add caching and a CDN before you buy a bigger plan.",
  tags: "hosting for high traffic website how much traffic can shared hosting handle hosting for 100000 visitors bandwidth calculator website crash traffic spike best hosting for traffic",
  updated: "2026-12-24",
  sections: [
    { h: "Turn monthly visits into one busy second", body: [
      "Take 100,000 visits a month and 3 pages each. That's 300,000 pages, so 10,000 a day. Busy hour takes about 10% of the day, 1,000 pages. In a second that's 0.28.",
      "One page in nearly four seconds! That's why the small plan survives. Now the same people come together because a celebrity shared your link, 2,000 in five minutes, 3 pages each. It's 20 pages a second. Seventy times more, with the same monthly number.",
      { table: { head: ["Visits a month", "Pages in a busy second", "Usually enough"], rows: [
        ["10,000", "0.03", "Smallest shared plan"],
        ["100,000", "0.3", "Shared with caching"],
        ["500,000", "1.4", "Good shared plan or 4 GB VPS, cached"],
        ["1,000,000", "2.8", "VPS or managed host, with CDN"],
        ["Spike: 2,000 people in 5 minutes", "20", "Caching decides, not the plan"],
      ], caption: "Arithmetic with 3 pages per visit and 10% of the day in the busy hour. The last column is our judgement." } },
    ] },
    { h: "What one plan can give", body: [
      "Use PHP workers. If your plan has 20 workers and a page takes 0.5 second to make, the ceiling is about 40 uncached pages in a second, in theory. CPU will stop you earlier, because one core can't really work on 20 pages at once.",
      "Cached pages don't use a worker at all. The server just hands over a file. This is why caching beats upgrading, nearly always.",
      { tool: "response-time", why: "Your time to first byte is roughly how long a worker is busy. Under 0.2 second usually means it's cached." },
    ] },
    { h: "Do these before you upgrade", body: [
      { steps: [
        "Turn on page cache. LiteSpeed Cache if your host runs LiteSpeed, otherwise any one good plugin. Only one.",
        "Put a CDN in front. Images and CSS then never touch your server.",
        "Make pictures smaller. A 4 MB photo of your office is not needed.",
        "Remove the plugins that show in every page but nobody uses.",
        "Block bad bots. On small sites they can be more than the people.",
      ] },
      "Details are in [why a website is slow](/guides/slow-website), it's the same work.",
    ] },
    { h: "Bandwidth, quickly", body: [
      "Page size × pages in a month. 2 MB × 300,000 = 600 GB. Hostinger's Single plan has 100 GB, its bigger ones are unlimited. With a CDN most of this isn't counted on your host.",
      { tool: "bandwidth", why: "Put page size and visits. If the answer scares you, reduce page size before anything else." },
    ] },
    { h: "Expecting a big day?", body: [
      "Sale, exam result, TV mention. One week before:",
      { list: [
        "Make the landing page fully static, no slider pulling from database.",
        "Move the buy or register step to a service that can take it, if possible.",
        "Tell your host the date. Hostinger's page mentions a free 24-hour boost on its plans, ask how to use it.",
        "Load test on a copy, never on the live site at noon.",
        "Freeze changes. No plugin updates on the day before.",
      ] },
      "Sites that are different for each user, like a [shop with cart](/guides/woocommerce-hosting) or a learning portal, feel the load first. They can't be cached, so size those with [VPS sizing](/guides/choose-a-vps).",
    ] },
    { h: "Signs it's really time to move up", body: [
      "Caching is on, images are small, and still at busy hours the CPU graph is flat at the top or you get [502 errors](/guides/502-bad-gateway). Then it's time. (Very few sites go as far as [dedicated hosting](/guides/dedicated-hosting).) Compare [shared and VPS](/guides/shared-vs-vps), and check [the small print limits](/guides/unlimited-hosting-limits) of whatever you buy next. Companies are compared in [best web hosting by situation](/guides/best-web-hosting), and [VPS providers](/providers/vps) can be filtered by server location.",
    ] },
  ],
  faq: [
    ["How many visitors at the same time can shared hosting take?", "For cached pages, hundreds. For uncached ones, maybe 5 to 20 a second as rough guess. Test yours, themes and plugins change it fully."],
    ["Does cloud hosting scale by itself?", "Only if it's set up for it. Most plans sold as \"cloud hosting\" are a bigger fixed box."],
    ["Are bots counted as traffic?", "By your server, yes. By Google Analytics, mostly not. That's why the host's numbers look bigger than yours."],
  ],
  tools: ["bandwidth", "response-time", "page-size", "cache-check", "cdn-check", "vps-size-calculator"],
  related: ["slow-website", "unlimited-hosting-limits", "shared-vs-vps", "choose-a-vps", "woocommerce-hosting"],
  hosts: ["hostinger"],
  sources: [
    { label: "Hostinger: plan parameters and limits", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
    { label: "Hostinger India: web hosting", url: "https://www.hostinger.com/in/web-hosting" },
    { label: "WordPress: optimisation", url: "https://developer.wordpress.org/advanced-administration/performance/optimization/" },
  ],
};
export default guide;
