import type { Guide } from "../types";
const guide: Guide = {
  id: "woocommerce-hosting",
  topic: "wordpress",
  title: "WooCommerce hosting: what your shop really needs",
  seoTitle: "WooCommerce Hosting: Requirements, Cost and Sizing",
  description: "WooCommerce needs PHP 8.3, 256 MB memory and daily backups. See what to buy at each order level, real India prices, and settings to change on day one.",
  question: "What hosting do I need for a WooCommerce store?",
  answer: "**A new shop with under a hundred products runs fine on a good shared plan with daily backups.** WooCommerce recommends PHP 8.3 or newer, MySQL 8.0 or newer, HTTPS, and a 256 MB memory limit. Move to a 4 GB VPS or managed host when many people are in cart and checkout together, because those pages can't be cached.",
  tags: "woocommerce hosting best hosting for woocommerce ecommerce hosting wordpress hosting for online store woocommerce requirements memory limit online shop hosting india",
  updated: "2026-12-24",
  sections: [
    { h: "What WooCommerce asks for", body: [
      { table: { head: ["Thing", "Recommended", "Where to check"], rows: [
        ["PHP", "8.3 or newer", "Hosting panel, PHP version"],
        ["Database", "MySQL 8.0 or MariaDB 10.6, or newer", "WooCommerce, Status"],
        ["WordPress memory limit", "256 MB or more", "WooCommerce, Status"],
        ["HTTPS", "Must, for payments", "[SSL check](/tools/ssl-check)"],
      ], caption: "From WooCommerce's server requirements page, December 2026." } },
      "Already have a site? Open WooCommerce, Status. Anything in red there is your to-do list.",
    ] },
    { h: "What to buy at each stage", body: [
      { table: { head: ["Your shop", "Take", "Why"], rows: [
        ["Starting, few orders a week", "Shared with daily backup", "Cheap, enough"],
        ["10 to 50 orders a day", "Top shared or cloud plan, or 4 GB VPS", "More workers for checkout"],
        ["Sale days with crowd", "Managed WooCommerce or 8 GB VPS", "Somebody should be awake"],
        ["You hate maintenance", "Shopify", "They do it"],
      ], caption: "Order numbers are rough, your plugins matter as much." } },
      "On Hostinger India, daily backup begins at the Unlimited plan: ₹249 a month for 48 months, then ₹649. The Premium plan below that has weekly. For a blog weekly is okay. For a shop, losing six days of orders is not.",
      "Shopify India's first plan is ₹1,994 monthly, or ₹1,499 a month paid yearly. Costlier, but no updates, no hosting, no hacking worry. If you're alone and selling is your actual work, think about it seriously.",
    ] },
    { h: "Why shops feel slow when blogs don't", body: [
      "A blog page is made once and copied to everyone. Cart, checkout and account pages are different for each person, so server makes them fresh each time. That's PHP workers and database, every click.",
      "So a cheap plan can show a quick home page and a dead checkout. Test the checkout. That's where the money is.",
    ] },
    { h: "Set these on day one", body: [
      { steps: [
        "Memory limit in `wp-config.php`:",
        "Exclude cart, checkout and my-account from page cache. Good plugins do it alone, but check. Else one customer sees another's cart.",
        "Send order mail by SMTP. Otherwise [it goes to spam](/guides/email-going-to-spam), and customers call you.",
        "Use a real cron job in the panel, every 5 minutes, instead of WordPress's own one. Then stock and mails don't wait for a visitor.",
        "Place a real order of ₹1 with your real payment method, and refund it.",
      ] },
      { code: "define( 'WP_MEMORY_LIMIT', '256M' );", label: "wp-config.php" },
      { warn: "Never update WooCommerce directly on the live shop in business hours. Take a backup, try it on a staging copy, then do it at night." },
    ] },
    { h: "Costs people forget", body: [
      { list: [
        "Payment gateway fee, on every order.",
        "Paid extensions: shipping, invoices, COD verification. They renew yearly.",
        "GST invoice format, usually a plugin.",
        "Someone's time for updates, two hours a month at least.",
      ] },
      "Full picture with build cost is in [website cost in India](/guides/website-cost-india).",
    ] },
  ],
  faq: [
    ["Can WooCommerce run on cheapest shared plan?", "It will open, yes. With 1 GB memory and weekly backups I wouldn't take orders on it."],
    ["How many products can it handle?", "Thousands. Product count is rarely the trouble. Filters, search and people checking out at the same time are."],
    ["Can I move the shop later?", "Yes, only do it carefully so orders don't get lost in between. [Moving guide](/guides/move-website-no-downtime) covers the order freeze."],
  ],
  tools: ["ssl-check", "page-speed", "response-time", "gst-calculator", "profit-margin-calculator"],
  related: ["slow-website", "hosting-for-traffic", "website-cost-india", "move-website-no-downtime", "choose-a-vps"],
  hosts: ["hostinger"],
  sources: [
    { label: "WooCommerce: server requirements", url: "https://woocommerce.com/document/server-requirements/" },
    { label: "WordPress: requirements", url: "https://wordpress.org/about/requirements/" },
    { label: "Hostinger India: web hosting plans", url: "https://www.hostinger.com/in/web-hosting" },
    { label: "Shopify India: pricing", url: "https://www.shopify.com/in/pricing" },
  ],
};
export default guide;
