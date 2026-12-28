import type { Guide } from "../types";
const guide: Guide = {
  id: "domain-renewal-cost",
  topic: "domains",
  title: "Domain price in India: first year, renewal and late fees",
  seoTitle: "Domain Price in India: Renewal Cost and Expired Fees",
  description: "A .in is ₹549 then ₹899 a year, and a .store jumps from ₹99 to ₹5,329. See renewal prices by ending and what happens after a domain expires.",
  question: "How much does a domain cost per year in India?",
  answer: "**A .in costs about ₹549 the first year and ₹899 after, and a .com about ₹899 then ₹1,499, on Hostinger's India price list.** Offers at ₹1 or ₹99 are only for the first year. Some of those renew at more than ₹5,000. Always look at the renews column, and renew before expiry, because late recovery has an extra fee.",
  tags: "domain price in india domain renewal price domain cost per year domain hosting price .in domain price .com domain price godaddy domain renewal expired domain redemption fee cheap domain",
  updated: "2026-12-24",
  sections: [
    { h: "First year against renewal", body: [
      { table: { head: ["Ending", "First year", "Renews at, per year", "Our view"], rows: [
        [".in", "₹549", "₹899", "Best value for India"],
        [".co.in", "₹499", "₹799", "Cheapest to keep"],
        [".com", "₹899", "₹1,499", "Take it if it's free"],
        [".org", "₹879", "₹1,749", "NGO, community"],
        [".online", "₹99", "₹3,489", "Avoid for long use"],
        [".shop", "₹99", "₹3,879", "Same trap"],
        [".store", "₹99", "₹5,329", "Biggest jump here"],
        [".io", "₹3,099", "₹7,259", "Only if you really want it"],
      ], caption: "Hostinger India, 1 year prices, December 2026, before tax. New customers sometimes see lower." } },
      "See .store once. ₹99 looks like a gift. Five years of it is ₹99 plus four times ₹5,329, so ₹21,415. The .in for the same five years comes to ₹4,145.",
      "Two years later when customers know that name, you can't leave it. That's how the ₹99 is earned back.",
    ] },
    { h: "Pay for more years?", body: [
      "Sometimes it's a real saving. Three years of .in is ₹1,799 against ₹549 + ₹899 + ₹899 = ₹2,347 one by one. If it's your business name, take three.",
      "If it's an idea you had last night, take one year.",
    ] },
    { h: "What happens after the domain expires", body: [
      "It isn't deleted next morning. GoDaddy publishes its timeline, which is a good picture of how it goes:",
      { table: { head: ["Days after expiry", "What happens at GoDaddy"], rows: [
        ["0 to 5", "Still yours. Renew at normal price"],
        ["5", "Website and email stop. Visitors may see [NXDOMAIN](/guides/dns-probe-finished-nxdomain) or a parking page"],
        ["12", "Last auto-renew try"],
        ["18", "Leaves your account. Now there's a redemption fee"],
        ["26", "Goes on auction, others can bid"],
        ["72", "Gone from your account fully"],
      ] } },
      "Other registrars differ. ICANN's common part is a 30 day redemption period once a domain is deleted, then 5 days of pending delete, and then anybody can take it. Country endings like .in may follow different rules.",
      { warn: "Domain expired and email runs on it? Your password reset mails also go nowhere. Renew first, everything else after." },
    ] },
    { h: "Got an expired domain? Do this now", body: [
      { steps: [
        "Check the exact date and status with the tool below.",
        "Log in at the registrar. If there's a normal Renew button, press it and you're done.",
        "If it asks for a restore or redemption fee, chat with them and get the total before paying.",
        "After paying, wait some hours. If the site doesn't return, check that nameservers weren't changed to a parking page.",
      ] },
      { tool: "domain-expiry", why: "Gives the expiry date and status. redemptionPeriod means there's an extra fee, pendingDelete means it's too late to renew." },
    ] },
    { h: "Never lose it again", body: [
      { list: [
        "Auto-renew on, and a card that's valid. An expired card is the common reason.",
        "Owner email should be one you read daily, and **not** on the same domain.",
        "Registrars have to send reminders about a month and a week before. They go to spam a lot.",
        "Don't click on renewal letters from companies you never bought from. That is a known scam.",
      ] },
      "Paying too much every year? [Transfer the domain](/guides/transfer-domain) before next renewal. Give it three weeks. Only changing your web host? You don't need a transfer, [pointing the domain](/guides/connect-domain-to-hosting) is enough.",
    ] },
  ],
  faq: [
    ["Can I buy a domain permanently?", "No. You rent it, 10 years at most in one go for .com and .in, then renew."],
    ["Is a domain included with hosting?", "Often for first year. From the second you pay the renewal price yourself, count it in [hosting cost](/guides/hosting-renewal-prices)."],
    ["Why does it say expired but nobody can register it?", "It's in the redemption or pending delete stage. The old owner has a last chance before it opens to public."],
  ],
  tools: ["domain-expiry", "whois", "domain-availability", "domain-age"],
  related: ["transfer-domain", "hosting-renewal-prices", "connect-domain-to-hosting", "dns-probe-finished-nxdomain", "website-cost-india"],
  hosts: ["hostinger", "godaddy"],
  sources: [
    { label: "Hostinger India: domain prices", url: "https://www.hostinger.com/in/domain-name-search" },
    { label: "GoDaddy: what happens after domains expire", url: "https://www.godaddy.com/en-in/help/what-happens-after-domains-expire-6700" },
    { label: "ICANN: renewal and expiration questions", url: "https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en" },
    { label: ".IN registry: questions and answers", url: "https://www.registry.in/faqs" },
  ],
};
export default guide;
