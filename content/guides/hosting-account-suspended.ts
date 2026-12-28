import type { Guide } from "../types";
const guide: Guide = {
  id: "hosting-account-suspended",
  topic: "errors",
  title: "This account has been suspended: how to get your site back",
  seoTitle: "This Account Has Been Suspended: How to Get It Back",
  description: "A suspended hosting page means unpaid bill, malware, spam or too much resource use. How to tell which one, what to write to support, and save your data.",
  question: "Why is my hosting account suspended and how do I get it back?",
  answer: "**Your host has switched the site off, but the files are normally still there.** Four usual reasons: an unpaid bill, malware, spam emails, or using too much CPU. Search your inbox for the host's email, it states the reason. Unpaid means pay and it returns. For the others reply on the ticket, ask what must be removed, clean it, and ask for a recheck.",
  tags: "this account has been suspended hosting suspended website suspended contact your hosting provider cpanel suspendedpage account suspend malware unpaid",
  updated: "2026-12-24",
  sections: [
    { h: "Find the reason in five minutes", body: [
      { steps: [
        "Search all mail, spam folder also, for your host's name plus words like suspended, abuse, invoice.",
        "Log in to the billing area. That usually keeps working even when hosting is off. Look for an unpaid invoice.",
        "Check open tickets. Abuse teams mostly write there.",
        "Nothing anywhere? Maybe the person who built your site owns the hosting account. Call them, not the host.",
      ] },
      "That fourth one is more common than you'd think. The host can't talk to you about an account that's not in your name.",
      { table: { head: ["Reason", "What the message says", "How it ends"], rows: [
        ["Bill not paid", "Overdue, expired, renewal failed", "Pay it, ask support if it's not back soon"],
        ["Malware", "Infected files, phishing report", "Clean, then ask for a scan"],
        ["Spam", "Outgoing mail, blacklisted IP", "Find the script or hacked mailbox, change passwords"],
        ["Too much resource use", "CPU, processes, inode limit", "Reduce it or go to a bigger plan"],
        ["Rules or legal", "Copyright, banned content", "Remove the content or send your proof"],
      ] } },
    ] },
    { h: "Check it's really the hosting", body: [
      "An expired domain can also show a parking page that looks similar. If the page has adverts or \"this domain is for sale\", the hosting is fine and the domain is the trouble. See [what happens after a domain expires](/guides/domain-renewal-cost).",
      { tool: "domain-expiry", why: "A date in the past means you need to renew the domain, not fight with the hosting company." },
    ] },
    { h: "What to write to support", body: [
      "Short and useful gets a quicker answer than angry. Something like this:",
      { code: "Subject: example.com suspended, please share details\n\nMy account for example.com is suspended since 23 December.\nPlease tell me:\n1. The exact reason, and the file paths or log lines if any\n2. What I must do for it to be restored\n3. If I can get file manager or FTP access from my IP only, to clean it\n\nPlease don't delete any data. I am working on this today.", label: "Ticket" },
      "The third point matters the most. Many hosts can open access just for you while the public site stays off.",
    ] },
    { h: "Cleaning a hacked site so it stays clean", body: [
      { steps: [
        "Download a full copy first, even infected.",
        "Have a backup from before the hack? Restore that. It's quicker than hunting files.",
        "No backup: delete WordPress core folders `wp-admin` and `wp-includes` and upload fresh ones. Reinstall every plugin from the original source. Look for `.php` files inside `wp-content/uploads`, there should be none.",
        "Change all passwords: hosting, database, WordPress admins, FTP, email. All of them, same day.",
        "Remove admin users you don't know. Remove plugins you don't use, and any \"free\" copy of a paid one.",
        "Reply to the ticket with a list of what you did, and ask for a rescan.",
      ] },
      { warn: "Don't restore the backup and stop there. If the old hole is still open, same thing happens in a week, and a second suspension is harder to undo. Hostinger's terms say repeat spam can mean the account is closed." },
    ] },
    { h: "Can they really do this? What the terms say", body: [
      "Yes. Hostinger's terms let it suspend or terminate an account at its sole discretion, and its refund policy says services suspended for abuse are not refunded. GoDaddy's agreement caps Linux hosting accounts at 2,50,000 files and folders, and 100 GB of disk, even on [plans called unlimited](/guides/unlimited-hosting-limits). Other hosts have similar lines. (Read December 2026.)",
      "So don't argue that it's unfair. Ask what they need, do it, and then move if you don't like them. How to do that without downtime is [here](/guides/move-website-no-downtime).",
    ] },
    { h: "So it doesn't happen again", body: [
      { list: [
        "Keep one backup outside the hosting account. A backup inside a suspended account is no use to you.",
        "Keep the domain and hosting with two different companies, or at least know the login of both.",
        "Put a card on file that won't expire before the renewal.",
        "Update plugins every month. Dull, but it's how most sites get hacked.",
      ] },
    ] },
  ],
  faq: [
    ["How long before a suspended account is deleted?", "It differs by host, some weeks in many cases, and it's written in their terms. Don't assume. Ask on the ticket, and pay or download before that date."],
    ["Will my email stop too?", "If email runs on the same hosting, yes. This is one good reason to keep [business email](/guides/business-email) separate."],
    ["Does suspension harm my Google ranking?", "A day or two rarely does. For weeks, pages start dropping, because Google can't open them."],
  ],
  tools: ["domain-expiry", "blacklist", "safe-browsing", "website-down"],
  related: ["unlimited-hosting-limits", "move-website-no-downtime", "hosting-refund-policy", "email-going-to-spam"],
  hosts: ["hostinger", "godaddy"],
  sources: [
    { label: "Hostinger: terms of service", url: "https://www.hostinger.com/legal/universal-terms-of-service-agreement" },
    { label: "Hostinger: refund policy", url: "https://www.hostinger.com/legal/refund-policy" },
    { label: "GoDaddy: hosting agreement", url: "https://www.godaddy.com/en-in/legal/agreements/hosting-agreement" },
  ],
};
export default guide;
