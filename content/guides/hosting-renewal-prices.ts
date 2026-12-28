import type { Guide } from "../types";
const guide: Guide = {
  id: "hosting-renewal-prices",
  topic: "buying",
  title: "Web hosting price in India: first price vs renewal price",
  seoTitle: "Web Hosting Price in India: Renewal Costs Explained",
  description: "The ₹69 plan renews at ₹289. See Hostinger India's first and renewal prices with GST worked out, what GoDaddy hides, and five ways to pay less.",
  question: "Why is hosting renewal so expensive and what will I really pay?",
  answer: "**The low price is only for the first term, and only if you pay for years together.** Hostinger India's ₹69 plan needs ₹3,312 upfront for 48 months and then renews at ₹289 a month, a bit over four times. So compare plans by renewal price, add 18% GST, and take the longest term only if you're sure you'll stay.",
  tags: "web hosting price in india hosting renewal price hostinger renewal price godaddy renewal web hosting cost cheap web hosting cheap hosting website hosting cost gst",
  updated: "2026-12-24",
  sections: [
    { h: "Real prices from Hostinger India", body: [
      { table: { head: ["Plan", "Shown price", "You pay today", "With 18% GST", "Renews at", "One year renewal with GST"], rows: [
        ["Single", "₹69/mo", "₹3,312 for 48 months", "₹3,908", "₹289/mo", "₹4,092"],
        ["Premium", "₹149/mo", "₹7,152 for 48 months", "₹8,439", "₹449/mo", "₹6,358"],
        ["Unlimited", "₹249/mo", "₹11,952 for 48 months", "₹14,103", "₹649/mo", "₹9,190"],
        ["Pro", "₹599/mo", "₹28,752 for 48 months", "₹33,927", "₹1,599/mo", "₹22,642"],
      ], caption: "Read from hostinger.com/in in December 2026. GST and totals are our arithmetic, rounded." } },
      "Look at Single. One year of renewal costs more than your first four years together. Nothing illegal in it, it's printed under the button. Only the letters are small.",
    ] },
    { h: "Why the price jumps", body: [
      "Hosting companies pay a lot to win a new customer. The first term is a discount to bring you in. Renewal is the actual price. And moving a site feels scary, so most people just pay.",
      "It isn't so scary, by the way. [Moving without downtime](/guides/move-website-no-downtime) takes an evening. Where to go is in [our pick for each situation](/guides/best-web-hosting), or in the full list of [shared hosting providers](/providers/shared).",
    ] },
    { h: "What GoDaddy's page shows, and what it doesn't", body: [
      "GoDaddy India lists Starter at ₹89, Economy at ₹219, Deluxe at ₹329 and Ultimate at ₹399 a month, all \"for first 3-yr term\". Beside them are crossed-out prices of ₹299, ₹599, ₹849 and ₹1,099. The page I read does not clearly say that the crossed-out price is the renewal price, so check the cart before paying. (December 2026.)",
      "For Bluehost there's a separate page with its own mess of numbers: [Hostinger vs Bluehost](/guides/hostinger-vs-bluehost).",
    ] },
    { h: "Work out your own number", body: [
      "Formula is easy. Total of first term, plus renewal for the years after, plus GST, divided by all months.",
      "Example, Premium for 6 years: ₹7,152 for four years, then ₹449 × 24 = ₹10,776 for two more. Total ₹17,928. Divide by 72 months and it's ₹249 a month before tax. Not ₹149, and not ₹449 also.",
      { tool: "hosting-true-cost", why: "It does this for any host. Put renewal price from the small text under the plan." },
      { tool: "gst-calculator", why: "Most hosts show prices without GST. This adds the 18%." },
    ] },
    { h: "Five ways to pay less, without tricks", body: [
      { steps: [
        "**Long term only when you're sure.** Four years is the cheapest per month, but a dead project with 40 months left is not cheap.",
        "**Turn off auto-renew the day you buy.** Put a reminder 45 days before the end. Hostinger's terms allow charging up to 30 days before the period ends, so a reminder in last week is too late.",
        "**Ask before renewing.** Go to chat, say you're thinking to move. Sometimes there's an offer, sometimes not. It costs nothing to ask.",
        "**Buy smaller.** One site with few hundred visitors a day doesn't need Unlimited.",
        "**Go free if your site is static.** A portfolio or landing page can sit on [free hosting](/guides/free-hosting) for years.",
      ] },
      { warn: "Turning off auto-renew also means the site goes off if you forget. Write the date somewhere you actually look." },
    ] },
    { h: "Costs that hide next to hosting", body: [
      { list: [
        "**Domain renewal.** Free for year one mostly, then full price. A .com renews at ₹1,499 at Hostinger India. More in [domain renewal cost](/guides/domain-renewal-cost), or [transfer it](/guides/transfer-domain) somewhere cheaper.",
        "**Email.** Hostinger's Premium and Unlimited plans say mailboxes are free for 1 year. Year two is chargeable.",
        "**Backups and restore.** Weekly on cheap plans, daily on bigger ones.",
        "**Migration.** Free at many hosts, but ask before and get it on chat.",
      ] },
    ] },
  ],
  faq: [
    ["Is a refund possible after renewal?", "At Hostinger yes, within 30 days of the renewal charge, because their policy counts renewal as a transaction. See [refund rules](/guides/hosting-refund-policy)."],
    ["Can I cancel and buy again as new customer?", "People do it with a new account and move the site over. It's work, and some offers need a new domain too. Compare with simply moving to another host. A promo code won't always help either: [this A2 Hosting coupon sum](/guides/a2-hosting-coupon) shows a discount that ends with the first term."],
    ["Is monthly billing better?", "For testing a project, yes. You pay more per month but can stop any time."],
  ],
  tools: ["hosting-true-cost", "gst-calculator", "discount-calculator", "domain-expiry"],
  related: ["hosting-refund-policy", "unlimited-hosting-limits", "domain-renewal-cost", "hostinger-vs-bluehost", "website-cost-india"],
  hosts: ["hostinger", "godaddy"],
  sources: [
    { label: "Hostinger India: pricing", url: "https://www.hostinger.com/in/pricing" },
    { label: "Hostinger India: domain prices", url: "https://www.hostinger.com/in/domain-name-search" },
    { label: "Hostinger: terms on auto-renewal", url: "https://www.hostinger.com/legal/universal-terms-of-service-agreement" },
    { label: "GoDaddy India: web hosting", url: "https://www.godaddy.com/en-in/hosting/web-hosting" },
  ],
};
export default guide;
