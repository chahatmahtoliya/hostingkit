import type { Guide } from "../types";
const guide: Guide = {
  id: "spf-dkim-dmarc",
  topic: "email",
  title: "SPF, DKIM and DMARC: what they are and how to set them up",
  seoTitle: "SPF, DKIM and DMARC Explained With Records to Copy",
  description: "SPF says who may send, DKIM signs the mail, DMARC says what to do with fakes. Copy the right DNS records for Google Workspace and check each one.",
  question: "What are SPF, DKIM and DMARC and how do I set them up?",
  answer: "**They are three DNS records that prove an email is really from your domain.** SPF lists the servers allowed to send. DKIM adds a signature to each mail. DMARC tells Gmail and others what to do if both fail. Set SPF and DKIM first, wait 48 hours, and then add DMARC with `p=none` so nothing gets blocked by mistake.",
  tags: "spf dkim dmarc spf record dkim record dmarc record spf record for google workspace dmarc policy email authentication v=spf1 include:_spf.google.com mx record",
  updated: "2026-12-24",
  sections: [
    { h: "Easy way to remember", body: [
      "Think of a wedding gate. SPF is the guest list. DKIM is the seal on the invitation, nobody can copy it. DMARC is what you told the guard: let them pass, keep them aside, or send back. Without DMARC the guard decides alone.",
    ] },
    { h: "SPF: one record, all your senders", body: [
      "It's a TXT record on `@`. For Google Workspace only:",
      { code: "v=spf1 include:_spf.google.com ~all", label: "TXT record, name @" },
      "Newsletter tool also sends for you? Add its include in the **same** line. This one is Google plus Amazon SES:",
      { code: "v=spf1 include:_spf.google.com include:amazonses.com ~all", label: "TXT record, name @" },
      { warn: "Only one SPF record per domain. With two, receivers return permerror and SPF counts for nothing." },
      "There's another trap, the limit of 10 DNS lookups. Every include costs one, and includes have includes inside. Cross ten and it's permerror again. Remove tools you left years back.",
      { tool: "spf-lookups", why: "Counts the lookups for you. Eight or more, start cleaning." },
      { h3: "~all or -all?" },
      "`~all` says probably fake. `-all` says surely fake. Google's own guide uses `~all`. With DMARC in place it's quite enough.",
    ] },
    { h: "DKIM: get the key from your mail provider", body: [
      { steps: [
        "Google Workspace: Admin console, Apps, Google Workspace, Gmail, Authenticate email.",
        "Generate the key. Choose 2048 bit. If your DNS company can't take such a long one, use 1024.",
        "Add a TXT record with name `google._domainkey` and paste the long value.",
        "Go back and press Start authentication. **People forget this**, and then DKIM never signs.",
      ] },
      "Each other service gives its own key with a different name before `._domainkey`. They live together without a fight, unlike SPF.",
    ] },
    { h: "DMARC: begin soft, then go strict", body: [
      { table: { head: ["Step", "Record", "Meaning"], rows: [
        ["Week 1", "`v=DMARC1; p=none; rua=mailto:dmarc@example.com`", "Only watch, send me reports"],
        ["After some clean weeks", "`v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com`", "Put failing mail in spam"],
        ["When all your senders pass", "`v=DMARC1; p=reject; rua=mailto:dmarc@example.com`", "Refuse failing mail"],
      ], caption: "TXT record, name _dmarc" } },
      "Google says SPF and DKIM should be working for 48 hours before you turn DMARC on. Reports come as XML files, ugly to read. The [report reader](/tools/dmarc-report) turns one into a table.",
      "Staying on `p=none` forever is common. It satisfies Gmail's bulk rule but it doesn't stop anybody from faking your name. Try to reach at least quarantine.",
    ] },
    { h: "Why DMARC fails when SPF passes", body: [
      "Alignment. The domain that passed has to match the domain in your From line. Your newsletter tool may pass SPF for its own domain, `mail.tool.com`, while From says `example.com`. For DMARC that's a fail.",
      "Fix is in the tool's settings, named domain authentication or custom sending domain. Add the records it gives and DKIM will be signed with your name.",
    ] },
    { h: "Check that all three work", body: [
      { tool: "email-health", why: "All records on one page. Green on each means DNS is right, then send one real mail to Gmail and see Show original." },
      "Don't have email on the domain at all? Still protect it: SPF `v=spf1 -all` and DMARC `p=reject`. Then nobody can send as you. Adding mailboxes later? [Business email on your domain](/guides/business-email) has the three ways.",
    ] },
  ],
  faq: [
    ["Do I need all three for a small business?", "Gmail's minimum is SPF or DKIM. But put all three, it's 20 minutes once, and otherwise you may be reading [why emails go to spam](/guides/email-going-to-spam) next month."],
    ["Where do I add these records?", "At the company where your nameservers point, not always where you bought the domain. [Connecting a domain](/guides/connect-domain-to-hosting) explains the difference. [NS check](/tools/ns-check) tells you."],
    ["How long till they work?", "Mostly an hour or so. Google says DKIM may need up to 48 hours."],
  ],
  tools: ["email-health", "spf", "dkim", "dmarc", "spf-generator", "dmarc-generator", "spf-lookups", "dmarc-report"],
  related: ["email-going-to-spam", "business-email", "connect-domain-to-hosting"],
  sources: [
    { label: "Google Workspace: set up SPF", url: "https://support.google.com/a/answer/33786?hl=en" },
    { label: "Google Workspace: set up DKIM", url: "https://support.google.com/a/answer/174124?hl=en" },
    { label: "Google Workspace: set up DMARC", url: "https://support.google.com/a/answer/2466580?hl=en" },
    { label: "RFC 7208: SPF standard", url: "https://www.rfc-editor.org/rfc/rfc7208.txt" },
    { label: "Google: email sender guidelines", url: "https://support.google.com/a/answer/81126?hl=en" },
  ],
};
export default guide;
