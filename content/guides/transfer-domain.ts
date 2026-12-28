import type { Guide } from "../types";
const guide: Guide = {
  id: "transfer-domain",
  topic: "domains",
  title: "Domain transfer: how to move a domain to another company",
  seoTitle: "Domain Transfer: Steps, Code, Time and Charges",
  description: "Turn off the lock, get the auth code, pay for a year and approve. Covers the 60 day lock, .in rules, costs, and keeping the site and email running.",
  question: "How do I transfer a domain from one registrar to another?",
  answer: "**Switch off the lock at the old company, take the auth code, enter it at the new company and pay.** It normally finishes in about 5 to 7 days, and your site stays on if the DNS doesn't change. You can't transfer in the first 60 days after registering or after the last transfer. For most domains the fee also adds one year.",
  tags: "domain transfer transfer domain godaddy to hostinger namecheap to cloudflare auth code epp code transfer code domain transfer charges time 60 day lock",
  updated: "2026-12-24",
  sections: [
    { h: "Do you even need a transfer?", body: [
      "Many people don't. If you only want the site to open from a new host, just [point the domain](/guides/connect-domain-to-hosting). Takes minutes and it's free.",
      "Transfer when you want cheaper renewal, everything in one account, or to leave a company you're tired of.",
    ] },
    { h: "Check these before starting", body: [
      { list: [
        "**Older than 60 days?** ICANN lets a registrar refuse a transfer within 60 days of registration or of the last transfer.",
        "**Changed the owner name or email recently?** That can begin another 60 day lock. So transfer first, edit the details after.",
        "**Can you open the owner's email?** Approval goes there.",
        "**Expiry not too near.** Keep two or three weeks in hand. Being in a hurry with an expiring domain isn't nice.",
        "**Where is your DNS?** If you use the old company's nameservers, they may stop serving after the transfer.",
      ] },
      { tool: "domain-lock", why: "If it says clientTransferProhibited, the lock is on and you have to switch it off at the old registrar." },
    ] },
    { h: "Steps", body: [
      { steps: [
        "Copy all DNS records from the old company. Screenshot is fine. A, CNAME, MX, TXT, every one.",
        "Old DNS going away? Set up the same records at Cloudflare or new host and change nameservers **now**, days before transfer.",
        "Turn off DNSSEC if it's on.",
        "Switch off the domain lock.",
        "Ask for the auth code. Also called EPP code or transfer code. By ICANN rules they have to give it within 5 days of asking.",
        "At the new company choose Transfer, type the domain, paste the code, pay.",
        "Click the approval link in email. Some old registrars also have an \"accept transfer\" button, press that and you save the waiting.",
        "After it's done, turn the lock and auto-renew back on.",
      ] },
      { warn: "Treat the auth code like a password. Anyone who has it and an unlocked domain can try to take it. Don't send it to a \"support agent\" who messaged you first." },
    ] },
    { h: "How long it takes", body: [
      "For .com and similar, if the old registrar doesn't answer in five calendar days, the transfer goes through by default. For .in the registry says it completes in five 24-hour periods after it starts. So a week, if your code was correct.",
      "Stuck longer? Nearly always it's one of three: lock still on, code copied with a space, or approval mail in spam.",
    ] },
    { h: "Charges, and is it worth it", body: [
      { table: { head: ["Domain", "Transfer to Hostinger India", "Renewal there later"], rows: [
        [".com", "₹969", "₹1,499"],
        [".in", "₹549", "₹899"],
        [".co.in", "₹579", "₹799"],
        [".org", "₹1,259", "₹1,749"],
        [".net", "₹1,459", "₹1,749"],
      ], caption: "Hostinger India, December 2026, before tax." } },
      "The transfer price is a first-year price again. What you'll pay later is the last column. Cloudflare says it sells domains at cost without markup, for renewals too, but the domain must use Cloudflare's nameservers and not all endings are there.",
      "Saving of ₹200 a year on one domain? Maybe leave it. On twelve domains, do it.",
    ] },
  ],
  faq: [
    ["Will my website go down during transfer?", "No, if nameservers stay the same and keep answering. It goes down only when the old company was also your DNS and it stops. That's why step 2 is there. Visitors would then see [DNS_PROBE_FINISHED_NXDOMAIN](/guides/dns-probe-finished-nxdomain) or a similar message."],
    ["Do I lose the remaining time on my domain?", "For .com and most others no, one year gets added to what is left. Few country domains work differently, so read the checkout page."],
    ["Can I transfer an expired domain?", "Sometimes yes, but not once it's in redemption. Renew it first at old place, simpler. See [domain renewal cost](/guides/domain-renewal-cost)."],
  ],
  tools: ["domain-lock", "whois", "domain-age", "ns-check", "domain-expiry"],
  related: ["connect-domain-to-hosting", "domain-renewal-cost", "move-website-no-downtime", "business-email"],
  hosts: ["hostinger", "cloudflare"],
  sources: [
    { label: "ICANN: transfer questions for domain holders", url: "https://www.icann.org/resources/pages/name-holder-faqs-2017-10-10-en" },
    { label: "ICANN: transfer policy", url: "https://www.icann.org/resources/pages/transfer-policy-2016-06-01-en" },
    { label: ".IN registry: questions and answers", url: "https://www.registry.in/faqs" },
    { label: "Hostinger India: domain and transfer prices", url: "https://www.hostinger.com/in/domain-name-search" },
    { label: "Cloudflare Registrar", url: "https://www.cloudflare.com/products/registrar/" },
  ],
};
export default guide;
