import type { Guide } from "../types";
const guide: Guide = {
  id: "unlimited-hosting-limits",
  topic: "buying",
  title: "Unlimited hosting: the limits written in small letters",
  seoTitle: "Unlimited Hosting: The Real Limits You Will Hit",
  description: "Unlimited hosting still limits files, CPU, memory and database size. See the real numbers from Hostinger and GoDaddy, and how to know you're close.",
  question: "Is unlimited hosting really unlimited?",
  answer: "**No. \"Unlimited\" mostly means they don't count bandwidth or number of websites. Files, CPU, memory and database size are still counted.** Hostinger's Unlimited plan has 50 GB disk, 600,000 files, 2 CPU cores and 3 GB RAM. GoDaddy caps Linux plans at 2,50,000 files. A normal site never reaches this. Ten sites with email can.",
  tags: "unlimited hosting unlimited web hosting inode limit inodes unlimited bandwidth unmetered hosting fair usage cpu limit resource limit reached 508",
  updated: "2026-12-24",
  sections: [
    { h: "What the plans actually allow", body: [
      { table: { head: ["Limit", "Hostinger Single", "Hostinger Premium", "Hostinger Unlimited"], rows: [
        ["Websites", "1", "3", "Unlimited"],
        ["Disk", "10 GB", "20 GB", "50 GB"],
        ["Files and folders (inodes)", "200,000", "400,000", "600,000"],
        ["CPU cores", "1", "1", "2"],
        ["Memory", "1 GB", "2 GB", "3 GB"],
        ["PHP workers", "20", "40", "60"],
        ["Bandwidth", "100 GB", "Unlimited", "Unlimited"],
        ["Size of one database", "3 GB", "3 GB", "3 GB"],
        ["Mail sent by PHP", "100 a day", "100 a day", "100 a day"],
      ], caption: "From Hostinger's own limits page, December 2026." } },
      "Credit where due, Hostinger prints all this openly. GoDaddy keeps it in the hosting agreement: no more than 2,50,000 inodes per Linux account, 1,000 tables per database and 100 GB of disk, \"including the unlimited plans\".",
    ] },
    { h: "Which limit you hit first", body: [
      "Not bandwidth. People worry about bandwidth and it's hardly ever that.",
      { h3: "PHP workers" },
      "One worker makes one page at a time. If a page takes one second to build and you have 20 workers, that's about 20 uncached pages in a second. Make the page slow, three seconds, and it drops to around 6 or 7. So slow plugin eats your plan. Visitors then see [502](/guides/502-bad-gateway) or 503.",
      { h3: "Inodes" },
      "Every file is one: each photo, each thumbnail, each email. WordPress makes several sizes from one upload. Hundred product photos become maybe seven hundred files.",
      { h3: "Daily mail from PHP" },
      "100 a day is finished quickly by a shop. Order mail, admin copy, password reset ([what a shop needs](/guides/woocommerce-hosting)). Send through proper SMTP instead, see [emails going to spam](/guides/email-going-to-spam).",
    ] },
    { h: "Check how near you are", body: [
      { steps: [
        "In the hosting panel open Resource usage, or in cPanel the Statistics column on the side.",
        "Note CPU, memory and inodes at your busy hour. Average hides the truth.",
        "With SSH, this shows which folder has most files:",
      ] },
      { code: "find . -xdev -type f | cut -d/ -f2 | sort | uniq -c | sort -rn | head", label: "Terminal, in your home folder" },
      "Over 80% in busy time again and again? Act now, when there is no emergency.",
    ] },
    { h: "Free up room before paying for more", body: [
      { list: [
        "Delete old backups kept inside the hosting. They're the biggest thing usually, and they aren't even safe there.",
        "Switch on page caching. Then most visits don't use a PHP worker.",
        "Clear `wp-content/cache` and old themes.",
        "Delete old mail, or move email to a separate service.",
        "Block bots that hit `wp-login.php` and `xmlrpc.php`.",
      ] },
      { warn: "Before deleting any backup, download one good copy to your computer and open it to see it's not broken." },
    ] },
    { h: "When is it worth to pay for bigger", body: [
      "After cleaning and caching, if you're still over the line, then yes. Compare next shared plan's **renewal** price with a small VPS. Hostinger's Pro plan renews at ₹1,599 a month while its KVM 1 VPS renews at ₹999, with 4 GB memory. VPS wants your time though. [Shared vs VPS](/guides/shared-vs-vps) helps to decide. Prefer to change company? See [which host suits which site](/guides/best-web-hosting) and the other [shared hosting providers](/providers/shared).",
    ] },
  ],
  faq: [
    ["What does unmetered bandwidth mean?", "They don't count the data, but the speed and CPU are still shared. It's more honest word than unlimited."],
    ["Can a host suspend me for using too much?", "Yes, terms allow it. Usually there's a slowdown or a warning mail first. If it happened already, see [account suspended](/guides/hosting-account-suspended)."],
    ["How many visitors can shared hosting take?", "Depends on caching more than on plan. There's a way to estimate in [hosting for traffic](/guides/hosting-for-traffic)."],
  ],
  tools: ["bandwidth", "page-size", "response-time", "vps-size-calculator"],
  related: ["hosting-for-traffic", "shared-vs-vps", "hosting-renewal-prices", "slow-website", "hosting-account-suspended"],
  hosts: ["hostinger", "godaddy"],
  sources: [
    { label: "Hostinger: plan parameters and limits", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
    { label: "GoDaddy: hosting agreement", url: "https://www.godaddy.com/en-in/legal/agreements/hosting-agreement" },
    { label: "Hostinger India: VPS prices", url: "https://www.hostinger.com/in/vps-hosting" },
  ],
};
export default guide;
