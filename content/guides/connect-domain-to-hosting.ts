import type { Guide } from "../types";
const guide: Guide = {
  id: "connect-domain-to-hosting",
  topic: "domains",
  title: "How to connect a domain to hosting",
  seoTitle: "How to Connect a Domain to Hosting (Any Registrar)",
  description: "Connect a domain to hosting two ways: change nameservers or add an A record. Exact records, how long it takes, and how to not break your email.",
  question: "How do I connect my domain to my hosting?",
  answer: "**Two ways. Change the domain's nameservers to the ones your host gives, or keep them and point an A record to your host's IP address.** Nameservers is easier for a new domain. Use the A record if email already works on that domain, so it stays untouched. Then add the domain inside your hosting account, and wait from few minutes to a day.",
  tags: "connect domain to hosting how to connect domain with hosting point domain to hosting hostinger godaddy namecheap vercel shopify cloudflare change nameservers a record dns propagation time",
  updated: "2026-12-24",
  sections: [
    { h: "Which way should you use", body: [
      { table: { head: ["Your situation", "Use"], rows: [
        ["New domain, no email on it", "Nameservers"],
        ["Google Workspace or Zoho mail already working", "A record"],
        ["Site on Vercel, Netlify, Shopify", "A record and CNAME they show you"],
        ["You want Cloudflare in front", "Nameservers to Cloudflare, then A record there"],
        ["Domain and hosting at same company", "Nothing mostly, just assign it"],
      ] } },
      "Why it matters: nameservers move **all** your DNS. Website, email, everything. An A record moves only the website.",
    ] },
    { h: "Way 1: change the nameservers", body: [
      { steps: [
        "In your hosting panel add the domain to your plan. The host then shows two nameservers.",
        "Copy both exactly. Hostinger's help page says the values can differ by domain, so don't take them from some blog. Not from here also.",
        "Log in where you **bought** the domain. Open the domain, find Nameservers, choose custom.",
        "Delete the old ones, paste the new two, save.",
        "Check them with the tool below, not by refreshing the site.",
      ] },
      { tool: "ns-check", why: "When it lists the new nameservers, your part is over. The rest is just waiting." },
      { warn: "If DNSSEC is on, turn it off at the registrar before changing. Cloudflare's docs warn the domain can become unreachable otherwise. And write down old MX and TXT records first, else email stops." },
      { table: { head: ["Bought at", "Where the setting is"], rows: [
        ["GoDaddy", "My Products, Domains, your domain, DNS, Nameservers"],
        ["Namecheap", "Domain List, Manage, Nameservers, Custom DNS"],
        ["Hostinger", "Domains, your domain, DNS / Nameservers"],
        ["Cloudflare", "Can't change for domains bought there, use A record"],
      ], caption: "Menus get renamed. If it's not there, search nameserver in their help." } },
    ] },
    { h: "Way 2: only the A record", body: [
      "Find your hosting IP address in the panel, under plan details. Then in your current DNS:",
      { code: "Type   Name   Value            TTL\nA      @      203.0.113.10     300\nCNAME  www    example.com      300", label: "DNS records, put your own IP" },
      "`@` means the domain itself. Remove any older A record on `@`, because with two of them visitors go to old server half of the time. Weird bug, and it's always this.",
      { h3: "A record or CNAME?" },
      "A record gives a number. CNAME says \"same as that other name\". The bare domain normally needs A, and `www` can be CNAME. Some providers like Cloudflare flatten a CNAME, so there it works on the bare domain too.",
    ] },
    { h: "How long it takes", body: [
      "The change is live on the DNS server nearly at once. What you wait for is old answers to be forgotten by other networks. That's TTL, in seconds. With TTL of 300, five minutes. With 14400, four hours. Nameserver changes take longer, Hostinger mentions up to 24 hours for custom nameservers to finish checking.",
      { tip: "Changing an existing site? Put the TTL down to 300 a day before. Then the switch itself is quick." },
      { tool: "dns-propagation", why: "Shows what different networks are seeing now. Mixed results means still spreading, it's normal." },
    ] },
    { h: "Connected but still not opening", body: [
      { list: [
        "**[DNS_PROBE_FINISHED_NXDOMAIN](/guides/dns-probe-finished-nxdomain):** no record found, or the domain has expired.",
        "**Host's default page or 404:** DNS is right, but you didn't add the domain inside the hosting account.",
        "**[Not private warning](/guides/ssl-certificate-errors):** SSL is not issued yet. Do it after DNS is right.",
        "**[Too many redirects](/guides/too-many-redirects):** Cloudflare on Flexible mode, mostly.",
        "**www works, without www doesn't:** one record is missing.",
      ] },
    ] },
  ],
  faq: [
    ["Do I need to transfer the domain to my host?", "No. Pointing is enough, [domain and hosting are separate things](/guides/start-here). [Transfer](/guides/transfer-domain) only changes who you pay for renewal."],
    ["Will my email stop?", "With A record change, no. With nameservers, yes, unless you add the same MX and [SPF, DKIM and DMARC](/guides/spf-dkim-dmarc) records at the new place first."],
    ["Can one domain point to two hostings?", "Different parts can. `example.com` at one and `shop.example.com` at another, each with own A record."],
  ],
  tools: ["ns-check", "dns-propagation", "dns-lookup", "cname-check", "ssl-check"],
  related: ["transfer-domain", "dns-probe-finished-nxdomain", "ssl-certificate-errors", "business-email", "put-a-website-online"],
  hosts: ["hostinger", "godaddy", "namecheap", "cloudflare"],
  sources: [
    { label: "Hostinger: point a domain to Hostinger", url: "https://www.hostinger.com/support/1863967-how-to-point-a-domain-to-hostinger/" },
    { label: "Cloudflare: change your nameservers", url: "https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/" },
    { label: "Cloudflare: CNAME flattening", url: "https://developers.cloudflare.com/dns/cname-flattening/" },
    { label: "Cloudflare: time to live", url: "https://developers.cloudflare.com/dns/manage-dns-records/reference/ttl/" },
  ],
};
export default guide;
