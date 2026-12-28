import type { Guide } from "../types";
const guide: Guide = {
  id: "choose-a-vps",
  topic: "vps",
  title: "How much VPS do you need? RAM, CPU and disk in plain words",
  seoTitle: "How Much RAM Do You Need for a VPS? Simple Sizing",
  description: "Most first servers are too big. A sizing table for WordPress, Node, Docker and databases, commands to check real use, and when to go one size up.",
  question: "How much RAM and CPU do I need for a VPS?",
  answer: "**For one WordPress site or a small Node app, 2 GB RAM and 1 or 2 cores is enough.** With 1 GB it runs but a database and updates will push it over. Take 4 GB for a shop, or a few apps together. RAM finishes first, CPU later. Start small, watch it for two weeks, then resize. Going up is easier than going down.",
  tags: "how much ram for server vps size vps requirements vps server best vps cloud vps choose vps 2gb ram vps how many cores vps for wordpress docker",
  updated: "2026-12-24",
  sections: [
    { h: "Sizing table", body: [
      { table: { head: ["What you'll run", "RAM", "Cores", "Disk"], rows: [
        ["Static sites, VPN, small bot", "1 GB", "1", "20 GB"],
        ["One WordPress site", "2 GB", "1 to 2", "40 GB"],
        ["Next.js or Node app plus Postgres", "2 to 4 GB", "2", "40 GB"],
        ["WooCommerce shop", "4 GB", "2", "60 GB"],
        ["3 to 5 small apps in Docker", "4 GB", "2", "80 GB"],
        ["Hosting panel plus many sites", "4 GB and up", "2 to 4", "100 GB"],
        ["A game server for friends", "Depends on game", "2 to 4", "See [game server hosting](/guides/game-server-hosting)"],
        ["Self-hosted AI model", "Different world", "GPU", "Don't use a normal VPS"],
      ], caption: "Our starting points for light to medium traffic. Not benchmarks. Measure your own." } },
      { tool: "vps-size-calculator", why: "Gives a starting size from your own list of software and visitors." },
    ] },
    { h: "How to count RAM yourself", body: [
      "Add it up. Linux and small services take near 300 to 400 MB. MySQL or Postgres, give 500 MB. Then PHP: each worker can use 60 to 100 MB on a WordPress with usual plugins. Ten workers is up to 1 GB.",
      "So 0.4 + 0.5 + 1 = 1.9 GB. That's where 2 GB comes from, and why 1 GB feels okay on Monday and dies on sale day. Linux usually kills MySQL first, and visitors see a [database connection error](/guides/error-establishing-database-connection).",
      "WooCommerce asks for a 256 MB PHP memory limit. It's the max for one request, not the normal use, but plan for some of them together.",
    ] },
    { h: "Read the plan page like this", body: [
      { list: [
        "**vCPU shared or dedicated.** Shared is okay for websites. For video or builds all day take dedicated.",
        "**Traffic quota** in the location you choose. In [India](/guides/vps-in-india) it's sometimes much less.",
        "**Resize:** can you go up without reinstalling? Disk normally can't be made smaller afterwards.",
        "**Backups:** included or extra, and how many days.",
        "**Billing:** hourly means you can test for ten rupees. Prepaid means it's a marriage.",
        "**Root access and OS:** Ubuntu LTS, unless you have a reason.",
      ] },
    ] },
    { h: "Check what you really use", body: [
      { code: "free -h          # look at \"available\", not \"free\"\nuptime           # load, compare with number of cores\ndf -h            # disk\nps aux --sort=-%mem | head", label: "Terminal" },
      { table: { head: ["You see", "Then"], rows: [
        ["Available memory under 15% at busy hour", "More RAM, or fewer workers"],
        ["Load above your number of cores for long", "More CPU, or find the slow query"],
        ["Swap growing daily", "RAM is short"],
        ["Disk over 80%", "Clean logs and old backups first"],
        ["Everything under 30%", "You're paying for air. Go smaller"],
      ] } },
      "Low \"free\" number makes people panic. Linux uses spare memory for cache, that's good. Only `available` counts.",
    ] },
    { h: "Add swap on small servers", body: [
      "On 1 or 2 GB machines swap saves you from sudden kills. It's slow, a safety net only.",
      { code: "sudo fallocate -l 2G /swapfile\nsudo chmod 600 /swapfile\nsudo mkswap /swapfile\nsudo swapon /swapfile\necho '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab", label: "Terminal" },
      { warn: "Use `tee -a`, with the -a. Without it you overwrite /etc/fstab and the server may not boot." },
    ] },
    { h: "Do you want a VPS at all?", body: [
      "If this page made you tired, that's useful information. Someone must do updates each month and answer when it stops. [Shared hosting](/guides/shared-vs-vps) or an [app platform](/guides/free-backend-hosting) takes that away. If you enjoyed it, buy a small one from any of the [VPS providers](/providers/vps), and do [the first hour of security](/guides/secure-linux-server) straight.",
    ] },
  ],
  faq: [
    ["Is 1 GB RAM enough?", "For static sites and small bots, yes. For WordPress with its database on same server it's tight, add swap and caching."],
    ["More RAM or more CPU?", "RAM first, for websites. CPU matters for builds, image processing, and pages that can't be cached."],
    ["How many websites on one VPS?", "A 4 GB server can hold several quiet sites. One busy site can fill the same machine. Traffic decides, not the count. See [hosting for traffic](/guides/hosting-for-traffic)."],
  ],
  tools: ["vps-size-calculator", "bandwidth", "hosting-true-cost", "port-check"],
  related: ["vps-in-india", "shared-vs-vps", "secure-linux-server", "hosting-for-traffic", "deploy-nextjs"],
  sources: [
    { label: "WooCommerce: server requirements", url: "https://woocommerce.com/document/server-requirements/" },
    { label: "WordPress: optimisation", url: "https://developer.wordpress.org/advanced-administration/performance/optimization/" },
    { label: "DigitalOcean: Droplet sizes", url: "https://www.digitalocean.com/pricing/droplets" },
    { label: "OVHcloud India: VPS and traffic quotas", url: "https://www.ovhcloud.com/en-in/vps/" },
  ],
};
export default guide;
