import type { Guide } from "../types";
const guide: Guide = {
  id: "business-email",
  topic: "email",
  title: "Business email on your own domain: options and setup",
  seoTitle: "Business Email: How to Create One on Your Domain",
  description: "Get you@yourdomain.com with Google Workspace, your host's mailbox or free forwarding. India prices, the MX record to add, and mistakes that lose mail.",
  question: "How do I create a business email with my own domain?",
  answer: "**Buy a domain, choose who keeps the mailbox, and add that company's MX record in your DNS.** Google Workspace starts at ₹99 per user a month in India. Many hosting plans include mailboxes free for first year. If you only want to receive at your name, email forwarding is free. After MX, add SPF, DKIM and DMARC or your mail may go to spam.",
  tags: "business email create business email free business email price domain email hosting email hosting google workspace mx record zoho mail professional email custom domain email",
  updated: "2026-12-24",
  sections: [
    { h: "Three ways, pick one", body: [
      { table: { head: ["Way", "Cost", "Good for", "Problem"], rows: [
        ["Google Workspace Base", "₹99 per user a month before tax, 20 GB", "You live in Gmail already", "Base is for up to 20 users"],
        ["Google Workspace Starter", "₹270 per user a month, 30 GB", "Bigger team, wants Gemini", "Adds up with many people"],
        ["Mailbox with hosting", "Often free for first year", "One or two addresses, tight budget", "Moves with your hosting, chargeable later"],
        ["Email forwarding", "Free at many DNS companies", "Only receiving", "Replies go from your personal address"],
      ], caption: "Google prices from its India page, December 2026. An intro offer was showing too, look at the regular price." } },
      "For somebody whose customers write by email daily, I'd pay for Workspace. For a shop that lives on WhatsApp, hosting mailbox is fine.",
      "Why not just gmail.com address? It works. But `rajtraders2019@gmail.com` on an invoice looks less serious, and you lose it if that one account is locked.",
    ] },
    { h: "Set up Google Workspace, step by step", body: [
      { steps: [
        "Sign up with your domain name. Create the first user, it's you.",
        "Verify the domain: Google gives a TXT record, add it in DNS.",
        "Delete old MX records.",
        "Add the new one below.",
        "Wait, then send a mail to yourself from outside.",
        "Add [SPF, DKIM and DMARC](/guides/spf-dkim-dmarc). Not optional really.",
      ] },
      { code: "Type  Name  Priority  Value\nMX    @     1         smtp.google.com", label: "DNS record for Google Workspace" },
      "Older articles tell you to add five records starting with `aspmx`. Those are the old way. Google says accounts already using them can leave them alone.",
      { warn: "From the moment MX changes, new mail goes to the new place only. Create every mailbox **before** you change it, else mails to a missing address bounce." },
      { tool: "mx-check", why: "Should show only the new provider. If the old one is still in the list, some mails will land there and you'll never see them." },
    ] },
    { h: "Mailbox from your hosting company", body: [
      "Open Emails in the panel, create the address, done. The MX is set by itself if your nameservers are also there. Read the period: Hostinger's Premium plan says 2 mailboxes per website, free for 1 year.",
      "One risk I'd think about. If hosting gets suspended or expires, website and email stop on the same day. And then you can't even write to support from your own address.",
    ] },
    { h: "Which addresses to make", body: [
      "One real mailbox and some aliases. `hello@`, `billing@` and `careers@` can all come to one inbox and an alias costs nothing in most services. Don't pay for four users when you're one person.",
      "Also make `postmaster@` or `dmarc@` for reports. Keep it as alias.",
    ] },
    { h: "Changing from one provider to another", body: [
      { steps: [
        "Create all users and aliases at the new place.",
        "Copy old mail over by IMAP. Workspace has an import tool in the admin console.",
        "Change MX in the evening.",
        "Keep the old account alive for two weeks, look inside every day for late mails.",
        "Update SPF: add new sender, remove the old one after.",
      ] },
      "Changing the website host only? Then don't touch MX. [Moving a website](/guides/move-website-no-downtime) explains how both stay separate.",
    ] },
  ],
  faq: [
    ["Can I get a business email for free?", "To receive, yes with forwarding. A full mailbox with sending for free is rare now and comes with limits. Free trial and free first year aren't the same as free."],
    ["Can I use my domain email inside the Gmail app?", "Yes. With Workspace it is Gmail. For other mailboxes add the account by IMAP."],
    ["Why are my new emails going to spam?", "New domain plus missing records. Follow [this fix](/guides/email-going-to-spam) in order."],
  ],
  tools: ["mx-check", "email-health", "spf-generator", "smtp-test"],
  related: ["spf-dkim-dmarc", "email-going-to-spam", "connect-domain-to-hosting", "website-cost-india"],
  hosts: ["hostinger"],
  sources: [
    { label: "Google Workspace India: pricing", url: "https://workspace.google.com/intl/en_in/pricing.html" },
    { label: "Google Workspace: set up MX records", url: "https://support.google.com/a/answer/174125?hl=en" },
    { label: "Hostinger India: web hosting plans", url: "https://www.hostinger.com/in/web-hosting" },
  ],
};
export default guide;
