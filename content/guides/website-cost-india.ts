import type { Guide } from "../types";
const guide: Guide = {
  id: "website-cost-india",
  topic: "buying",
  title: "Website cost in India: what you should really pay",
  seoTitle: "Website Cost in India: Static, WordPress and Shop",
  description: "A website in India can cost ₹549 a year or ₹4 lakh. Prices by type, a worked budget with GST, yearly charges, and how to read a developer's quote.",
  question: "How much does a website cost in India?",
  answer: "**Doing it yourself, a small site costs about ₹549 to ₹8,500 to start. Getting it made usually runs ₹5,000 to ₹80,000 for a small business, and ₹1.5 lakh or more for an agency-built shop.** After that keep some thousand rupees a year for domain, hosting and email. The build is one-time, the renewals never stop.",
  tags: "website cost in india website price website banane ka kharcha website development cost static website cost wordpress website cost ecommerce website cost per month shopify website cost in india",
  updated: "2026-12-24",
  sections: [
    { h: "Price by type of website", body: [
      { table: { head: ["What you want", "Somebody builds it", "You do it yourself"], rows: [
        ["1 to 5 page site", "₹5,000 to ₹50,000", "Domain only, on free hosting"],
        ["Small business, 5 to 15 pages", "₹10,000 to ₹80,000", "Domain plus shared hosting"],
        ["Custom design, 10 to 20 pages", "₹80,000 to ₹1,50,000", "Not realistic for a beginner"],
        ["Online shop", "₹1,50,000 to ₹4,00,000 and up", "WooCommerce or Shopify, monthly"],
        ["Custom web app", "₹2,50,000 to ₹10,00,000 and up", "If you can code"],
      ], caption: "Built-for-you ranges are from Hostinger India's 2026 cost guide. No official rate exists in India." } },
      "The ranges are wide because \"website\" means ten different things. GoDaddy's India guide also says there's no set price. If you're not sure which type you need, [start here](/guides/start-here). So don't ask people \"website ka price kya hai\". Give them a page list, then the quotes become comparable.",
    ] },
    { h: "Cheapest proper site: one budget worked out", body: [
      "Say you're a tuition teacher in Jaipur. You want five pages and an email.",
      { table: { head: ["Item", "First year", "Later, each year"], rows: [
        [".in domain", "₹549", "₹899"],
        ["Free static hosting", "₹0", "₹0"],
        ["SSL", "₹0", "₹0"],
        ["Gmail address you already have", "₹0", "₹0"],
        ["**Total before tax**", "**₹549**", "**₹899**"],
      ], caption: "Domain prices from Hostinger India, December 2026." } },
      "Want WordPress so you can edit easily? Hostinger's Premium plan is ₹7,152 for 48 months with a domain free for first year. With GST it's ₹8,439, paid at once. Later it renews at ₹449 a month. That jump is explained in [renewal prices](/guides/hosting-renewal-prices). Other hosts are compared in [best web hosting](/guides/best-web-hosting) and the [shared hosting list](/providers/shared).",
    ] },
    { h: "Online shop: WooCommerce or Shopify", body: [
      "Shopify India lists its first plan at ₹1,994 a month, or ₹1,499 when you pay yearly (December 2026). Hosting is inside that. WooCommerce plugin is free, but you pay for hosting and you look after it.",
      "Selling under 20 orders a month and money is tight? WooCommerce on a decent shared plan. You don't want to touch updates ever? Shopify. What the shop needs from hosting is in [WooCommerce hosting](/guides/woocommerce-hosting).",
      "Payment gateway charges come on top in both, per order. Ask for that rate in writing.",
    ] },
    { h: "The yearly costs nobody tells you in the quote", body: [
      { list: [
        "**Domain:** ₹899 a year for .in and ₹1,499 for .com at Hostinger's renewal rate.",
        "**Hosting:** the renewal rate, not the ad rate.",
        "**[Business email](/guides/business-email):** Google Workspace India starts at ₹99 per user a month for its Base plan, before tax.",
        "**Maintenance:** Hostinger's guide puts support at ₹1,500 to ₹10,000 a year. Agencies often quote that per month, so read the unit.",
        "**Content and photos.** Mostly forgotten till last day. Then the site sits empty for months.",
      ] },
    ] },
    { h: "How to read a developer's quote", body: [
      "Ask these before paying advance:",
      { steps: [
        "Is the domain registered in **my** name and my email? This is the biggest fight later.",
        "Who owns the hosting login? I want it too.",
        "How many pages and how many rounds of changes?",
        "Is GST included?",
        "What will I pay next year, in total?",
        "If I leave you, do I get all the files and database?",
        "Will it work properly on a cheap Android phone?",
      ] },
      { warn: "Never let the developer buy the domain in their own account. If they stop picking up the phone, your name goes with them. Check the owner in [WHOIS](/tools/whois), or ask for a screenshot of the registrar account." },
      "A quote of ₹3,000 for \"unlimited pages with SEO\" is a template with your logo. Nothing wrong with that if you know it's that.",
    ] },
  ],
  faq: [
    ["What does a website cost per month in India?", "For a small WordPress site, take the hosting renewal plus domain divided by 12. With Hostinger Premium and a .com it's roughly ₹449 + ₹125, so near ₹575 before GST."],
    ["Can I make a website for free?", "Yes, with a free address like yourname.github.io or a builder's free plan. For your own name you must pay for the domain. See [free hosting](/guides/free-hosting). The steps are in [how to put a website online](/guides/put-a-website-online)."],
    ["Is a freelancer or agency better?", "Under about 15 pages, a good freelancer. For a shop with many products and people to train, agency makes more sense."],
  ],
  tools: ["hosting-true-cost", "gst-calculator", "domain-availability", "whois"],
  related: ["start-here", "hosting-renewal-prices", "woocommerce-hosting", "put-a-website-online", "business-email"],
  hosts: ["hostinger"],
  sources: [
    { label: "Hostinger India: website cost guide 2026", url: "https://www.hostinger.com/in/tutorials/website-cost" },
    { label: "Hostinger India: pricing", url: "https://www.hostinger.com/in/pricing" },
    { label: "Hostinger India: domain prices", url: "https://www.hostinger.com/in/domain-name-search" },
    { label: "Shopify India: pricing", url: "https://www.shopify.com/in/pricing" },
    { label: "Google Workspace India: pricing", url: "https://workspace.google.com/intl/en_in/pricing.html" },
  ],
};
export default guide;
