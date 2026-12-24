import type { Guide } from "../types";
const guide: Guide = {
  id: "start-here",
  topic: "start",
  title: "What is web hosting? Start here if all of this is new",
  seoTitle: "What Is Web Hosting? Simple Meaning, Types and Cost",
  description: "Web hosting is rented space on a computer that never sleeps. Learn how domain, hosting and DNS fit together, which type you need and what it costs.",
  question: "What is web hosting in simple words?",
  answer: "**Web hosting is renting space on a computer that stays on all day, so people can open your website any time.** A domain is your address, hosting is the house, and DNS is the signboard that joins them. For a first website you need one domain and one small shared plan, or a free static host. Nothing else on day one.",
  tags: "what is web hosting meaning simple words types of web hosting web hosting kya hai website hosting explained beginner domain and hosting difference",
  updated: "2026-12-24",
  sections: [
    { h: "The three things people mix up", body: [
      { table: { head: ["Thing", "What it is", "If it's missing"], rows: [
        ["Domain", "The name, like example.com. You rent it yearly", "People can't find you by name"],
        ["Hosting", "The computer where your files live", "The name opens nothing"],
        ["DNS", "Settings that say which name goes to which computer", "Both are paid for, still the site doesn't open"],
      ] } },
      "You can buy domain and hosting from one company or two different ones. Both work. Two companies is little more setup, but if one of them gives trouble you don't lose everything together.",
      "And email? That is a fourth thing. It can live with your hosting or somewhere else, and it has its own DNS records. See [business email on your domain](/guides/business-email).",
    ] },
    { h: "Types of web hosting, and which one is yours", body: [
      { table: { head: ["Type", "Who it's for", "Skip it if"], rows: [
        ["[Static or free](/guides/free-hosting)", "Portfolio, landing page, docs", "You need WordPress or a login area"],
        ["Shared", "Blog, small business, first WordPress", "Your app must run all the time"],
        ["[Managed WordPress](/guides/wordpress-hosting)", "WordPress that earns money", "You have a hobby blog"],
        ["App platform", "Node, Python, Next.js from GitHub", "Your site is plain WordPress"],
        ["VPS", "People who can handle a Linux server", "Word \"SSH\" is new to you"],
        ["Cloud", "Apps which grow and shrink", "You want a fixed bill"],
        ["[Dedicated](/guides/dedicated-hosting)", "Very big or very sensitive work", "Nearly everybody else"],
      ] } },
      "Most readers belong in the first two rows. Honestly. Names and prices for each case are in [best web hosting](/guides/best-web-hosting). Companies will push you upward because upward costs more.",
      "Confused between second and fifth? [Shared vs VPS](/guides/shared-vs-vps) is just about that.",
    ] },
    { h: "What it costs in India, real example", body: [
      "Hostinger's India page, read in December 2026, shows its Single plan at ₹69 a month. Sounds like ₹69. But you pay ₹3,312 today for 48 months, and after that it renews at ₹289 a month. Tax is extra.",
      "That's how whole industry shows prices, not one company. Learn it once from [renewal prices explained](/guides/hosting-renewal-prices) and you'll read each pricing page differently.",
      { tool: "hosting-true-cost", why: "Put the first price, renewal price and years. It shows what you really pay per month." },
    ] },
    { h: "Your first website, in order", body: [
      { steps: [
        "Write one line on what the site must do. \"Show my work and phone number\" is enough.",
        "Choose the name and check if it's free with [domain availability](/tools/domain-availability). Short, easy to spell on phone.",
        "Pick the type from the table above.",
        "Buy the domain, 1 year is fine. Then hosting. Say no to the extras in the cart.",
        "[Connect the domain to hosting](/guides/connect-domain-to-hosting).",
        "Turn on free SSL so the address starts with https.",
        "Put up the site. Full steps are in [how to host a website](/guides/put-a-website-online). Budget first? [Website cost in India](/guides/website-cost-india).",
      ] },
      { tip: "In the cart, untick things like paid SSL, site security and SEO tool. You can add any of them later. Nobody ever needed all of it on first day." },
    ] },
    { h: "Words you will meet this week", body: [
      { list: [
        "**Bandwidth:** how much data leaves your server in a month.",
        "**cPanel, hPanel:** the control panel where you click things in place of typing commands.",
        "**Uptime:** how much of the time the site is on. 99.9% still means about 43 minutes off per month.",
        "**Nameserver:** tells the world which company keeps your DNS.",
        "**SSL:** makes the connection private. Free is fine.",
        "**Inode:** one file or folder. Plans count them, quietly. More in [unlimited hosting limits](/guides/unlimited-hosting-limits).",
      ] },
    ] },
  ],
  faq: [
    ["Can I have a website without hosting?", "No, the files must sit somewhere. But you may not pay for it. Site builders and free static hosts include hosting inside."],
    ["Do I need to know coding?", "Not for WordPress or a builder. You'll need patience for one weekend, that's more true."],
    ["What happens if I stop paying?", "Site goes off, and after some time the files are deleted. Domain and hosting expire separately, so keep both dates noted."],
  ],
  tools: ["domain-availability", "hosting-true-cost", "dns-lookup", "site-doctor"],
  related: ["put-a-website-online", "hosting-renewal-prices", "free-hosting", "shared-vs-vps", "website-cost-india"],
  hosts: ["hostinger"],
  sources: [
    { label: "Hostinger India: web hosting plans", url: "https://www.hostinger.com/in/web-hosting" },
    { label: "Hostinger: plan parameters and limits", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
    { label: "Cloudflare: DNS record types", url: "https://developers.cloudflare.com/dns/manage-dns-records/reference/dns-record-types/" },
  ],
};
export default guide;
