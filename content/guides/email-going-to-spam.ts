import type { Guide } from "../types";
const guide: Guide = {
  id: "email-going-to-spam",
  topic: "email",
  title: "Emails going to spam: why it happens and how to stop it",
  seoTitle: "Emails Going to Spam Instead of Inbox: How to Fix",
  description: "Emails landing in spam usually lack SPF, DKIM or DMARC. Check them in two minutes, fix your website's mail, and stay under Gmail's 0.3% spam limit.",
  question: "Why are my emails going to spam and how do I fix it?",
  answer: "**Most times your domain isn't proving that the mail is really from you.** Add SPF, DKIM and DMARC records in your DNS, and send website mail through proper SMTP, not PHP mail. If all three pass and it still lands in spam, then it's your list or your content: people didn't ask for it, or they press spam.",
  tags: "emails going to spam instead of inbox email going to spam gmail outlook spam folder wordpress contact form spam deliverability blacklist spf dkim dmarc",
  updated: "2026-12-24",
  sections: [
    { h: "Find your reason in two minutes", body: [
      { steps: [
        "Send a mail from your address to a Gmail account.",
        "Open it there, press the three dots, choose Show original.",
        "Look at the top. SPF, DKIM and DMARC each say PASS or FAIL.",
      ] },
      { table: { head: ["What you see", "So the problem is"], rows: [
        ["SPF fail", "The sending service isn't in your SPF record"],
        ["DKIM fail or missing", "Key not added in DNS, or not switched on"],
        ["Both pass, DMARC fail", "They pass for another domain and not yours"],
        ["All pass, still spam", "Reputation, content or the list"],
        ["Only website mails go to spam", "Your site sends by PHP mail"],
      ] } },
      { tool: "deliverability", why: "It checks the records of your domain together and says which one is missing." },
    ] },
    { h: "Fix the records", body: [
      "In short: one SPF record listing everyone who sends for you, a DKIM key from each sending service, and a DMARC record starting with `p=none`. Exact records for Google Workspace and others are in [SPF, DKIM and DMARC setup](/guides/spf-dkim-dmarc).",
      "The classic mistake is two SPF records. You added Google one year, then a newsletter tool. Two records is an error by the standard, and both stop counting. Merge into one.",
    ] },
    { h: "Website and contact form mails", body: [
      "WordPress sends by PHP mail by default. That goes from a shared server, with nobody's signature, along with your neighbours' mail. No wonder.",
      { steps: [
        "Take an SMTP service or use your mailbox's own SMTP login.",
        "Install an SMTP plugin, put host, port 587, username and password.",
        "Set From address on **your** domain, like `hello@example.com`.",
        "In contact forms put visitor's address in Reply-To. Never in From. Google specially warns about pretending to be a Gmail address.",
      ] },
      "On cheap plans PHP mail is limited also. Hostinger's shared plans allow 100 a day.",
    ] },
    { h: "What Gmail and Yahoo demand now", body: [
      { table: { head: ["Rule", "Everybody", "Over 5,000 a day to Gmail"], rows: [
        ["SPF or DKIM", "Need at least one", "Need both"],
        ["DMARC", "Good to have", "Must, `p=none` is accepted"],
        ["Spam complaints", "Under 0.3%", "Under 0.3%"],
        ["One-click unsubscribe", "Good to have", "Must, for marketing mail"],
        ["TLS and reverse DNS", "Yes", "Yes"],
      ], caption: "From Google's sender guidelines. Yahoo's are nearly same." } },
      "0.3% means 3 people out of 1,000. That's not much. One bought list and you cross it the same afternoon.",
    ] },
    { h: "Records pass, still in spam", body: [
      { list: [
        "**Check blacklists.** If the server's IP is listed, use a different sending service. Waiting is slow.",
        "**Mailbox on cheap shared hosting?** A proper [business email](/guides/business-email) service has better standing.",
        "**New domain?** Start with small numbers, people who know you, and grow over some weeks.",
        "**Clean the list.** Remove those who didn't open anything in 6 months. Hurts, but works.",
        "**Never bought lists.** There's no fix for that one.",
        "**Look at the mail itself.** One big image with no text, short links, and an attachment. Any filter will doubt it.",
        "**Ask few people to mark Not spam** and reply. It helps for them, it's no cure for all.",
      ] },
      { tool: "blacklist", why: "Checks your sending IP and domain on the public lists. One small list is no panic. Spamhaus is." },
    ] },
  ],
  faq: [
    ["Why does it go to spam only in Outlook?", "Microsoft keeps its own reputation score. Records can be perfect and a new domain still waits. Send steady small amounts, and try their sender tools."],
    ["How long after fixing does it get better?", "Records work in hours up to 48. Reputation takes weeks. Don't change five things daily, you'll never know what helped."],
    ["Can I send mail from my own VPS?", "You can try, but many providers block the ports and new IPs have bad names. Use a service. See [VPS in India](/guides/vps-in-india)."],
  ],
  tools: ["deliverability", "spf", "dkim", "dmarc", "blacklist", "email-header", "bulk-sender"],
  related: ["spf-dkim-dmarc", "business-email", "unlimited-hosting-limits", "hosting-account-suspended"],
  hosts: ["hostinger"],
  sources: [
    { label: "Google: email sender guidelines", url: "https://support.google.com/a/answer/81126?hl=en" },
    { label: "Yahoo: sender best practices", url: "https://senders.yahooinc.com/best-practices/" },
    { label: "RFC 7208: SPF standard", url: "https://www.rfc-editor.org/rfc/rfc7208.txt" },
    { label: "Hostinger: plan limits, PHP mail", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
  ],
};
export default guide;
