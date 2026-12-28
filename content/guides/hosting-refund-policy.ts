import type { Guide } from "../types";
const guide: Guide = {
  id: "hosting-refund-policy",
  topic: "buying",
  title: "Hosting refund: how to actually get your money back",
  seoTitle: "Hosting Refund Policy: Hostinger and GoDaddy Rules",
  description: "Hostinger and GoDaddy refund hosting within 30 days, but domains have only 4 or 5 days. The exact rules, what is never refunded, and how to ask.",
  question: "Can I get a refund on web hosting?",
  answer: "**Yes, mostly within 30 days for yearly hosting, but the domain is a different clock.** Hostinger gives 30 days on hosting and 96 hours on a new domain. GoDaddy gives 30 days on annual plans and 5 days on a new domain. Cancelling is not the same as asking for refund, so ask for it clearly, before the day passes.",
  tags: "hostinger refund policy godaddy refund hosting refund money back guarantee cancel hosting domain refund 30 day money back renewal refund",
  updated: "2026-12-24",
  sections: [
    { h: "The rules, side by side", body: [
      { table: { head: ["Product", "Hostinger", "GoDaddy"], rows: [
        ["Yearly hosting", "30 days", "30 days, but 48 hours if the plan is under a year"],
        ["New domain", "96 hours", "5 days"],
        ["Hosting renewal", "30 days from the renewal charge", "30 days for annual plans"],
        ["Domain auto-renewal, one year", "Ask support", "45 days"],
        ["VPS", "30 days, and only once in 180 days", "Check the plan"],
        ["Paid with crypto", "Never", "Check with them"],
        ["Suspended for abuse", "Never", "Check with them"],
      ], caption: "Read from both refund policies in December 2026. Some country domains have their own rules." } },
      "Bought from A2 Hosting? Its new owner has different rules for India, see the [A2 Hosting review](/guides/a2-hosting-review). One useful thing hidden here: Hostinger counts a renewal as a new transaction. So if auto-renew took your money last week and you didn't want it, you still have time.",
    ] },
    { h: "Why you may get less than you paid", body: [
      { list: [
        "**Free domain with the plan.** Hostinger's policy says a free domain from a deal is non-refundable. Ask what amount will come back before you confirm.",
        "**Domain itself.** After those few days the registry has been paid. Nobody will return it.",
        "**Used services.** GoDaddy's plans with AI credits become non-refundable once you use a credit.",
        "**Currency.** If you paid in dollars, your bank's rate on refund day will be different.",
      ] },
    ] },
    { h: "Ask in this order", body: [
      { steps: [
        "Take a backup and download it. After refund the files go.",
        "If you want to keep the domain, tell them so in the first message.",
        "Open chat or ticket. Write the words \"cancel **and refund**\".",
        "Ask for ticket number and expected date. Save a screenshot.",
        "Turn off auto-renew also. Separate setting, separate problem.",
        "No money after the date they told? Reply on same ticket with your bank statement.",
      ] },
      { code: "Please cancel my hosting plan for example.com and refund it to the\noriginal payment method. I bought it on 10 December 2026, so it is\ninside the 30 day period.\n\nI want to keep the domain. Please confirm the refund amount, and\nthe date I should expect it.", label: "Message to support" },
      { warn: "Cancel only after your site is running somewhere else. If you're moving, follow [the no downtime order](/guides/move-website-no-downtime) and keep both for a few days." },
    ] },
    { h: "Outside the 30 days", body: [
      "Honest answer, chances are low. Still try these: charged after you cancelled, charged twice, or service was really down and you have ticket proof. Those are billing mistakes, not policy, so say it that way.",
      "A card dispute with your bank is the last door. Use it only for true wrong charges. Hosts often lock the account when a dispute comes, and your domain can be sitting in there.",
    ] },
    { h: "Before you buy the next one", body: [
      "Still choosing? Start with [the host that fits your case](/guides/best-web-hosting) or the [shared hosting list](/providers/shared). [Hostinger vs Bluehost](/guides/hostinger-vs-bluehost) has both priced over five years. Test hard in the first two weeks, not in fourth. Move a copy of your real site, open it from phone, write one question to support at night and see who answers. That tells more than most [hosting reviews](/guides/hosting-reviews). And read what the [renewal price](/guides/hosting-renewal-prices) is, because refund regret is usually about that.",
    ] },
  ],
  faq: [
    ["How many days does the refund take to come?", "Depends on your bank and payment method. Ask support for the date, and count working days."],
    ["Can I refund only the domain and keep hosting?", "Yes if it's within the domain's own window, 96 hours at Hostinger for most new ones."],
    ["Is monthly hosting refundable?", "At GoDaddy only within 48 hours, and it counts every plan shorter than one year as monthly. Hostinger's page gives 30 days as its standard term."],
  ],
  tools: ["date-difference-calculator", "domain-expiry", "hosting-true-cost"],
  related: ["hosting-renewal-prices", "move-website-no-downtime", "hostinger-vs-bluehost", "domain-renewal-cost"],
  hosts: ["hostinger", "godaddy"],
  sources: [
    { label: "Hostinger: refund policy", url: "https://www.hostinger.com/legal/refund-policy" },
    { label: "GoDaddy: refund policy", url: "https://www.godaddy.com/en-in/legal/agreements/refund-policy" },
  ],
};
export default guide;
