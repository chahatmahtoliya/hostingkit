import type { Guide } from "../types";
const guide: Guide = {
  id: "move-website-no-downtime",
  topic: "wordpress",
  title: "How to move a website to a new host without downtime",
  seoTitle: "Migrate WordPress Site to New Host Without Downtime",
  description: "Copy the site, test it privately, then switch DNS. A checked order for migrating WordPress to a new host by plugin or by hand, with email kept safe.",
  question: "How do I migrate my WordPress site to a new host?",
  answer: "**Copy first, test second, switch DNS last, and cancel the old host only a week later.** Both servers carry the same site while DNS changes, so visitors never see a gap. For small WordPress sites a migration plugin does the copying. Big ones go faster by hand with files plus a database export. Lower your DNS TTL one day before.",
  tags: "migrate wordpress site to new host move website to another hosting website migration transfer wordpress site hostinger migration manual backup wordpress zero downtime",
  updated: "2026-12-24",
  sections: [
    { h: "The order that avoids downtime", body: [
      { table: { head: ["When", "What"], rows: [
        ["Day before", "TTL down to 300. Full backup, downloaded"],
        ["Hour 1", "Copy files and database to the new host"],
        ["Hour 2", "Test on new host with your hosts file"],
        ["Hour 3, quiet time", "Change the A record or nameservers"],
        ["Same day", "SSL, forms, checkout, email"],
        ["Day 7", "Cancel old hosting, take refund if any"],
      ] } },
      "People do it backwards. They cancel, then copy. Don't.",
      { tool: "dns-cutover-planner", why: "Put your TTL and switch time. It says when it's safe to turn off the old server." },
    ] },
    { h: "Copy it: the easy way", body: [
      "Not picked the new host yet? Compare [WordPress hosting](/guides/wordpress-hosting) first. Then ask the new host. Many do it free, Hostinger advertises unlimited free migrations. Give them access, then test the result yourself. Testing is the part nobody does for you.",
      "Or use a plugin like Duplicator, All-in-One WP Migration or UpdraftPlus. Good for small sites. On big ones they stop at an upload limit, and then by hand is quicker.",
    ] },
    { h: "Copy it: by hand", body: [
      { steps: [
        "Zip everything in the site folder, hidden `.htaccess` also. Download it.",
        "In phpMyAdmin select the database, Export, Quick, SQL.",
        "On the new host create a database and a user, attach them with all privileges.",
        "Import the SQL file. Upload and unzip the files.",
        "Edit `wp-config.php` with the new name, user, password and host.",
      ] },
      "Got SSH on both sides? Then it's three commands:",
      { code: "wp db export site.sql\nrsync -avz ./ user@NEW_SERVER_IP:/home/user/public_html/\n# then on the new server\nwp db import site.sql", label: "Terminal, in the site folder" },
      { warn: "Delete site.sql from the public folder after the import. Left there, anyone can download your full database, customers and all." },
      "If you see [error establishing a database connection](/guides/error-establishing-database-connection) now, it's step 5. Always.",
    ] },
    { h: "Test before anybody sees it", body: [
      "Tell only your own computer that the domain lives on the new server. Open the hosts file as administrator, `C:\\Windows\\System32\\drivers\\etc\\hosts` on Windows or `/etc/hosts` on Mac, and add:",
      { code: "203.0.113.10  example.com www.example.com", label: "hosts file, put your new server IP" },
      "Now open the site. You see the new copy, world sees the old. An SSL warning at this time is normal. Click through home page, one post, login, contact form, cart. Then **remove the line**. Forget it, and you'll be confused for days.",
    ] },
    { h: "Switch DNS without losing email", body: [
      "Changing just the A record leaves email alone. If you change nameservers, first make the same MX, SPF, DKIM and DMARC records at the new DNS. Details in [connecting a domain](/guides/connect-domain-to-hosting).",
      "If mailboxes were on the old host too, they don't move with the website. Download the mail or copy by IMAP before you cancel. This is where people actually lose data.",
      "Shop or busy comments? Stop orders for the last sync, otherwise an order placed on the old copy stays there. Maintenance mode for 20 minutes at 3 am is better than one lost order.",
    ] },
    { h: "Changing the domain name also?", body: [
      "Then database has old addresses inside. Don't do find and replace in the SQL file by text editor, it breaks serialised data. Use WP-CLI, it handles this properly:",
      { code: "wp search-replace 'https://old.com' 'https://new.com' --dry-run\nwp search-replace 'https://old.com' 'https://new.com'", label: "Terminal" },
      "First line only counts, nothing is changed. For SEO, put 301 redirects from every old page to the new one, and keep the old domain at least a year.",
    ] },
  ],
  faq: [
    ["Will moving host hurt my Google ranking?", "Not when addresses stay the same and the site stays up. Google's own advice is to lower the TTL about a week ahead, and keep the old server until traffic there stops."],
    ["How long does a migration take?", "Small site, one evening. DNS change needs up to a day more to reach everyone. A shop with thousands of orders, plan a full weekend."],
    ["Can I move without the old host's help?", "Yes, if you have panel or FTP login. If the account is [suspended](/guides/hosting-account-suspended), ask them for file access first."],
  ],
  tools: ["dns-cutover-planner", "dns-propagation", "ssl-check", "site-doctor", "broken-links"],
  related: ["connect-domain-to-hosting", "error-establishing-database-connection", "hosting-refund-policy", "slow-website", "business-email"],
  hosts: ["hostinger"],
  sources: [
    { label: "WordPress: migrating", url: "https://developer.wordpress.org/advanced-administration/upgrade/migrating/" },
    { label: "WP-CLI: search-replace", url: "https://developer.wordpress.org/cli/commands/search-replace/" },
    { label: "Google: move a site with no URL changes", url: "https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes" },
    { label: "Hostinger India: web hosting", url: "https://www.hostinger.com/in/web-hosting" },
  ],
};
export default guide;
