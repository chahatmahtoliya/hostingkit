import type { Guide } from "../types";
const guide: Guide = {
  id: "vps-in-india",
  topic: "vps",
  title: "VPS hosting in India: prices, locations and catches",
  seoTitle: "VPS Hosting in India: Real Prices and Server Locations",
  description: "Compare VPS prices with servers in India: OVHcloud, Hostinger, E2E, AWS Lightsail and DigitalOcean. Includes renewals, GST and the Mumbai traffic cap.",
  question: "Which is the best cheap VPS in India?",
  answer: "**Cheapest with a listed Indian location is OVHcloud VPS-1, from ₹420 a month before GST for 2 cores and 4 GB, but Mumbai has a 500 GB traffic quota.** Hostinger gives 4 GB for ₹599, prepaid for two years, and renews at ₹999. Want hourly billing and good documents? DigitalOcean Bangalore, though you pay more for the same memory.",
  tags: "vps hosting india cheap vps india best vps india vps server price in india mumbai vps bangalore vps cloud server india linux vps",
  updated: "2026-12-24",
  sections: [
    { h: "Prices next to each other", body: [
      { table: { head: ["Provider", "India location", "Small server", "Price", "Catch"], rows: [
        ["OVHcloud VPS-1", "Mumbai", "2 cores, 4 GB, 40 GB", "From ₹420/mo ex. GST", "500 GB quota in Mumbai, then 10 Mbps"],
        ["Hostinger KVM 1", "India", "1 core, 4 GB, 50 GB", "₹599/mo", "₹14,376 upfront for 24 months, renews ₹999"],
        ["E2E Networks E1LC", "India", "2 cores, 6 GB", "₹894.02/mo", "Taxes extra, plainer panel"],
        ["AWS Lightsail", "Mumbai", "2 cores, 1 GB, 40 GB", "$7/mo", "Mumbai gets half of the listed transfer"],
        ["DigitalOcean", "Bangalore", "1 core, 1 GB, 25 GB", "$6/mo", "2 GB is $12, 4 GB is $24"],
      ], caption: "From the companies' own pages, 9 to 24 December 2026." } },
      "Dollar bills go up and down with the rate, and your bank adds forex charge and tax. ₹ billing is easier if you need a GST invoice.",
    ] },
    { h: "Which one for what", body: [
      { list: [
        "**Learning, side project:** OVHcloud VPS-1. Or DigitalOcean if you want to delete it after three days.",
        "**One business site or app, two years sure:** Hostinger KVM 1 or KVM 2.",
        "**Client wants data kept in India and an Indian invoice:** E2E Networks.",
        "**Already using AWS:** Lightsail, so everything is in one bill.",
        "**Game server for friends:** few game hosts list Mumbai, [game server hosting](/guides/game-server-hosting) names them.",
        "**Heavy downloads or video:** read the traffic line first, not the CPU line.",
      ] },
      "Hetzner is the name everyone gives on Reddit for cheap servers. Good prices, but its own location list has Germany, Finland, USA and Singapore. No India. For a background worker who cares. For Indian visitors you'll feel it.",
    ] },
    { h: "Does the location matter really?", body: [
      "Yes for the first byte, less for the rest. Light in fibre needs time, and a page asks the server several times. From India to Europe one round trip is commonly well over 100 ms, inside India it's a small part of that. A CDN hides this for pictures, not for login, cart or search.",
      { tool: "response-time", why: "Test a site you know in each location. Look at the time to first byte." },
      "If all your customers are in USA, buy in USA. Sounds obvious, people still get it wrong because the bill was cheaper here.",
    ] },
    { h: "Read these five lines before paying", body: [
      { steps: [
        "**Prepaid or hourly?** The lowest monthly price often means two years together.",
        "**Renewal.** Hostinger's KVM 4 goes from ₹1,099 to ₹2,399.",
        "**Traffic** for the India location particularly.",
        "**Backups.** Hostinger and OVHcloud both say weekly backup is included. Others charge.",
        "**Refund.** Hostinger allows a VPS refund in 30 days, but once in 180 days only. [More on refunds](/guides/hosting-refund-policy).",
      ] },
    ] },
    { h: "After you buy", body: [
      "New server gets login attempts within minutes, from bots. Not personal. Do the [first hour of security](/guides/secure-linux-server) before you install anything. And don't plan to send email from it: DigitalOcean blocks ports 25, 465 and 587 on Droplets by default. Use an email service.",
      "Not sure on size? 1 GB is tight for WordPress with a database. 2 GB is a comfortable start. The sums are in [choose a VPS](/guides/choose-a-vps). More companies are in the [VPS provider list](/providers/vps), which you can filter by server location.",
    ] },
  ],
  faq: [
    ["Can I pay by UPI?", "Indian companies and Hostinger's India site show local payment methods at checkout. With AWS and DigitalOcean expect a card. Check the payment page before you spend time on setup."],
    ["Is Windows VPS available?", "Yes at some, and the licence costs extra. If your app runs on Linux, use Linux."],
    ["Is a cheap VPS better than shared hosting?", "Only if you can look after it. See [shared vs VPS](/guides/shared-vs-vps)."],
  ],
  tools: ["vps-size-calculator", "response-time", "gst-calculator", "ip-location"],
  related: ["choose-a-vps", "shared-vs-vps", "secure-linux-server", "hosting-for-traffic"],
  hosts: ["ovhcloud", "hostinger", "e2e", "aws", "digitalocean", "hetzner"],
  sources: [
    { label: "OVHcloud India: VPS", url: "https://www.ovhcloud.com/en-in/vps/" },
    { label: "Hostinger India: VPS plans", url: "https://www.hostinger.com/in/vps-hosting" },
    { label: "E2E Networks: pricing", url: "https://www.e2enetworks.com/pricing" },
    { label: "AWS Lightsail: pricing", url: "https://aws.amazon.com/lightsail/pricing/" },
    { label: "DigitalOcean: Droplet pricing", url: "https://www.digitalocean.com/pricing/droplets" },
    { label: "DigitalOcean: regions", url: "https://docs.digitalocean.com/platform/regional-availability/" },
    { label: "DigitalOcean: SMTP ports blocked", url: "https://docs.digitalocean.com/support/why-is-smtp-blocked/" },
    { label: "Hetzner: locations", url: "https://docs.hetzner.com/cloud/general/locations/" },
  ],
};
export default guide;
