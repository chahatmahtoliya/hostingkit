// Hand-picked guide links for pages that aren't guides. Checked by scripts/content.mjs: a wrong id fails the build.

/** What to read before choosing each kind of hosting. "" is the page with every provider. */
export const beforeBuying: Record<string, string[]> = {
  "": ["start-here", "best-web-hosting", "hosting-renewal-prices", "hosting-refund-policy", "shared-vs-vps", "hosting-reviews"],
  domain: ["domain-renewal-cost", "connect-domain-to-hosting", "transfer-domain", "dns-probe-finished-nxdomain"],
  static: ["free-hosting", "vercel-vs-netlify-vs-cloudflare", "deploy-nextjs", "put-a-website-online"],
  shared: ["best-web-hosting", "hosting-renewal-prices", "unlimited-hosting-limits", "hostinger-vs-bluehost", "hosting-refund-policy", "shared-vs-vps"],
  wordpress: ["wordpress-hosting", "woocommerce-hosting", "slow-website", "move-website-no-downtime"],
  platform: ["free-backend-hosting", "deploy-nextjs", "vercel-vs-netlify-vs-cloudflare", "choose-a-vps"],
  vps: ["choose-a-vps", "vps-in-india", "shared-vs-vps", "secure-linux-server"],
  cloud: ["vps-in-india", "choose-a-vps", "hosting-for-traffic", "secure-linux-server"],
  dedicated: ["dedicated-hosting", "hosting-for-traffic", "shared-vs-vps", "secure-linux-server"],
  colocation: ["dedicated-hosting", "secure-linux-server"],
};

/** Guides that help with a tool's result but don't list the tool themselves. No good match? Leave the tool out. */
export const toolGuides: Record<string, string[]> = {
  "reverse-dns": ["email-going-to-spam"],
  "txt-check": ["spf-dkim-dmarc", "connect-domain-to-hosting"],
  dnssec: ["dns-probe-finished-nxdomain", "connect-domain-to-hosting"],
  "ds-lookup": ["dns-probe-finished-nxdomain"],
  "dnskey-lookup": ["dns-probe-finished-nxdomain"],
  "ns-health": ["connect-domain-to-hosting", "dns-probe-finished-nxdomain"],
  "soa-lookup": ["connect-domain-to-hosting"],
  "bulk-dns": ["move-website-no-downtime"],
  "a-lookup": ["connect-domain-to-hosting", "dns-probe-finished-nxdomain"],
  "aaaa-lookup": ["connect-domain-to-hosting"],
  ping: ["vps-in-india"],
  traceroute: ["vps-in-india"],
  "reverse-ip": ["shared-vs-vps"],
  "server-headers": ["too-many-redirects", "502-bad-gateway"],
  cookies: ["too-many-redirects"],
  "password-strength": ["secure-linux-server"],
  "email-validator": ["email-going-to-spam"],
  "microsoft-sender": ["email-going-to-spam", "spf-dkim-dmarc"],
  bimi: ["spf-dkim-dmarc"],
  "mta-sts": ["spf-dkim-dmarc"],
  "tls-rpt": ["spf-dkim-dmarc"],
  "google-index": ["put-a-website-online", "move-website-no-downtime"],
  "sitemap-generator": ["put-a-website-online"],
  "robots-txt-generator": ["put-a-website-online"],
  "seo-audit": ["put-a-website-online", "slow-website"],
  "link-analyzer": ["move-website-no-downtime"],
  "mobile-friendly": ["slow-website"],
  "wp-theme": ["wordpress-hosting", "slow-website"],
  "http-code-meaning": ["500-internal-server-error", "502-bad-gateway"],
  "port-meaning": ["secure-linux-server"],
  sizer: ["choose-a-vps", "hosting-for-traffic"],
};

export type GuideCheck = {
  tool: string;
  after: number; // how many sections come before it
  title: string;
  text: string; // what to enter and how to read the answer; replaces the guide's own note about this tool
};

/** The checker shown in the middle of each guide. Every guide needs one. */
export const guideChecks: Record<string, GuideCheck> = {
  "500-internal-server-error": { tool: "site-doctor", after: 3, title: "Check your site now", text: "Enter your domain. The check goes from the domain to the page, shows the step that fails, and says what to do about it." },
  "502-bad-gateway": { tool: "website-down", after: 2, title: "Is the site down for everyone?", text: "Enter the page address. If our server can't open it either, the problem is on the site's side and nothing on your device will fix it." },
  "a2-hosting-coupon": { tool: "discount-calculator", after: 3, title: "See what the code really saves", text: "Enter the price and the percentage to see the saving in money, before you spend time hunting for a code." },
  "a2-hosting-review": { tool: "hosting-true-cost", after: 4, title: "Work out your full cost", text: "Use the renewal price from your own cart. That number decides whether the plan is cheap." },
  "abiotic-factor-server-hosting": { tool: "port-check", after: 4, title: "Can friends reach your server?", text: "Enter your public IP address and a port number to see whether that port accepts connections. This tests TCP only, and many games use UDP, so a closed result doesn't prove the game server is unreachable." },
  "best-web-hosting": { tool: "hosting-true-cost", after: 3, title: "Compare the real cost before you pay", text: "Enter the first price, the renewal price and how long you will keep the site. Try two years as well: if you may close the site early, a long prepaid term is not the cheap option." },
  "business-email": { tool: "mx-check", after: 2, title: "Check where your email goes", text: "Enter your domain. The list should show only your new email provider. If the old one is still there, some mail will go to the old mailbox." },
  "choose-a-vps": { tool: "vps-size-calculator", after: 2, title: "Work out how much RAM you need", text: "Enter the software you plan to run to get a starting size. Leave out what you don't use." },
  "connect-domain-to-hosting": { tool: "dns-propagation", after: 4, title: "Has your DNS change spread?", text: "Enter your domain to see the answer different networks give now. Mixed answers are normal and mean the change is still spreading." },
  "dedicated-hosting": { tool: "vps-size-calculator", after: 4, title: "Would a VPS be big enough?", text: "Enter what your apps use. If the answer is 8 GB or 16 GB, a VPS will probably do and you can save the money." },
  "deploy-nextjs": { tool: "ssl-check", after: 3, title: "Check https on your new site", text: "Enter your domain once it points at the server. The result shows whether the certificate is valid and when it runs out." },
  "dns-probe-finished-nxdomain": { tool: "dns-lookup", after: 2, title: "Does the domain answer at all?", text: "Enter the domain and choose the A record. If an address comes back, the problem is on your device or network. If nothing comes back, the problem is the domain." },
  "domain-renewal-cost": { tool: "domain-expiry", after: 3, title: "When does your domain expire?", text: "Enter your domain to see the date its registration runs out." },
  "email-going-to-spam": { tool: "deliverability", after: 1, title: "Check your domain's email setup", text: "Enter your domain. The check reads its email records together and says which one is missing." },
  "error-establishing-database-connection": { tool: "website-down", after: 3, title: "Is your site answering?", text: "Enter the page address after each fix. The check visits the page from our server, so your browser's saved copy can't mislead you." },
  "free-backend-hosting": { tool: "response-time", after: 3, title: "How long does your backend take to answer?", text: "Enter your app's address after it has been idle for a while, then run it again. A slow first answer and a quick second one usually means the app had gone to sleep." },
  "free-hosting": { tool: "domain-availability", after: 3, title: "Is your domain name free to buy?", text: "Free hosting works with your own domain on many hosts. Enter a name to see whether somebody already has it." },
  "game-server-hosting": { tool: "port-check", after: 4, title: "Is your server's port open?", text: "Enter the server's IP address and a port number. This tests TCP only, and many games use UDP, so a closed result doesn't prove the game server is unreachable." },
  "godlike-hosting": { tool: "hosting-true-cost", after: 3, title: "Work out the bill after the first month", text: "Enter the first price and the regular price to see what a full year costs, not only the first month." },
  "hosting-account-suspended": { tool: "domain-expiry", after: 2, title: "Suspended, or did the domain expire?", text: "Enter your domain. If the date is in the past, you need to renew the domain, and the hosting is not the problem." },
  "hosting-for-traffic": { tool: "response-time", after: 2, title: "How fast does your server answer?", text: "Enter a page address. The time to first byte is roughly how long one worker is busy with a visit. Under 0.2 seconds usually means the page came from a cache." },
  "hosting-refund-policy": { tool: "date-difference-calculator", after: 2, title: "How many days have you used?", text: "Enter the date you paid. Leave the second date empty to count up to today, then compare the answer with your host's refund window." },
  "hosting-renewal-prices": { tool: "hosting-true-cost", after: 3, title: "Work out your own number", text: "This works for any host. The renewal price is usually in the small text under the plan." },
  "hosting-reviews": { tool: "domain-age", after: 2, title: "How old is that review site?", text: "Enter the review site's domain to see when it was first registered. A new site can be honest, but a three-month-old one can't have five years of uptime data." },
  "hostinger-vs-bluehost": { tool: "hosting-true-cost", after: 3, title: "Compare the two with your own numbers", text: "Enter the prices and the number of years you expect to keep the site. The cheaper host can change when you keep it for two years and not five." },
  "move-website-no-downtime": { tool: "dns-propagation", after: 4, title: "Has the move reached everyone?", text: "After you switch DNS, enter your domain. When every service shows the new address, visitors are reaching the new host." },
  "pine-hosting": { tool: "hosting-true-cost", after: 4, title: "Work out the cost over time", text: "Enter the first price and the renewal price from the plan page to see the total you would pay." },
  "put-a-website-online": { tool: "site-doctor", after: 4, title: "Check your site before you share it", text: "Enter your domain to check DNS, SSL, redirects and the page together. Start with anything marked Fix first." },
  "secure-linux-server": { tool: "open-ports", after: 4, title: "Which ports are open on your server?", text: "Enter your server's address to see it from outside. You want 22, 80 and 443 open, and nothing else." },
  "shared-vs-vps": { tool: "response-time", after: 3, title: "Is your current server slow?", text: "Enter a page address to see how long the server takes to answer. Run it a few times, at busy and quiet hours, before you decide to pay for more." },
  "slow-website": { tool: "response-time", after: 1, title: "Is it the server?", text: "Enter a page address to see the time to first byte. Run it three times and use the middle result, because the first may not be cached." },
  "spf-dkim-dmarc": { tool: "email-health", after: 4, title: "Check all three records", text: "Enter your domain to see all the records in one report. When they pass, send one real email to Gmail and open Show original to confirm." },
  "ssl-certificate-errors": { tool: "ssl-check", after: 3, title: "Check your certificate", text: "Enter your domain and look at three things: the expiry date, the names the certificate covers, and whether the chain is complete." },
  "start-here": { tool: "domain-availability", after: 3, title: "Is your domain name free to buy?", text: "The first step is a name. Enter one to see whether somebody already has it." },
  "too-many-redirects": { tool: "redirects", after: 2, title: "See where the loop is", text: "Enter the page address. Every hop is listed in order, and the two addresses that keep repeating show which two settings disagree." },
  "transfer-domain": { tool: "domain-lock", after: 2, title: "Is your domain locked?", text: "Enter your domain. If the result says clientTransferProhibited, the lock is on and you have to switch it off at your current registrar." },
  "unlimited-hosting-limits": { tool: "page-size", after: 3, title: "How heavy is your page?", text: "Enter a page address to see how much a visitor downloads. Heavy pages use up a plan's limits sooner." },
  "vercel-vs-netlify-vs-cloudflare": { tool: "response-time", after: 3, title: "How fast is your site today?", text: "Enter a page address before you move and note the time. Run it again after the move to see whether anything got better." },
  "vps-in-india": { tool: "response-time", after: 3, title: "How fast does your server answer?", text: "Enter a site that runs in each location you are considering, and compare the time to first byte." },
  "website-cost-india": { tool: "gst-calculator", after: 3, title: "Add GST to a quote", text: "Enter the amount from the quote to see the price with tax, or the tax hidden inside it." },
  "woocommerce-hosting": { tool: "response-time", after: 4, title: "How fast does your shop answer?", text: "Enter your cart page, not the home page. If it takes more than 800 ms again and again, start planning a move." },
  "wordpress-hosting": { tool: "hosting-true-cost", after: 3, title: "Add up five years for your plan", text: "Enter the first price, the renewal price and the years for any plan to see what you will really pay per month." },
  "zap-hosting": { tool: "hosting-true-cost", after: 4, title: "Work out the cost over time", text: "Enter the first price and the renewal price from the plan page to see the total you would pay." },
};
