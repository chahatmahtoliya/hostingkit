# Keyword and linking plan

Written 24 December 2026. One page per question, grouped in clusters. Each cluster has a main page (pillar) and smaller pages (spokes) that link to each other.

## How to read the volumes

No paid keyword tool was used. Volumes are monthly searches published by other sites, which disagree with each other and are mostly **global, not India**, and undated.

- **KS**: keysearch.co list. **AT**: adtargeting.io list. **SP**: seopital.co list, January 2025.
- **AC**: the phrase shows up in Google autocomplete (India or US), so people do search it, but no number was found. Do not write a number for these. Check them in Google Keyword Planner.

## Clusters

| Page | Type | Main keyword | Published volume | Also covers |
|---|---|---|---|---|
| **Start** | | | | |
| start-here | Pillar | web hosting / what is web hosting | web hosting: 135,000 KS, 195,000 AT | types of web hosting, domain and hosting difference (AC) |
| put-a-website-online | Spoke | how to host a website | AC | make a website for free, host with domain name (AC) |
| free-hosting | Spoke | free website hosting | 40,500 KS, 66,400 AT | free web hosting 40,500 KS; free hosting 60,500 KS; free domain and hosting 14,800 KS |
| **Buying** | | | | |
| hosting-renewal-prices | Pillar | web hosting price in india | AC | cheap web hosting 12,100 KS; web hosting cost 9,900 SP; hostinger renewal price (AC) |
| website-cost-india | Spoke | website cost in india | AC | static, wordpress, shopify website cost in india (AC) |
| hostinger-vs-bluehost | Spoke | hostinger vs bluehost | AC | bluehost pricing 3,800 AT; bluehost hosting 4,200 AT |
| unlimited-hosting-limits | Spoke | unlimited hosting | 2,800 AT | unlimited web hosting 4,400 SP |
| hosting-refund-policy | Spoke | hostinger refund policy | Not found | godaddy refund |
| shared-vs-vps | Spoke | shared hosting vs vps | AC | shared hosting 9,800 AT |
| hosting-for-traffic | Spoke | how much traffic can shared hosting handle | Not found | bandwidth |
| **Errors** | | | | |
| 502-bad-gateway | Pillar | 502 bad gateway | AC | 502 nginx, 502 meaning, 504 (AC) |
| 500-internal-server-error | Spoke | 500 internal server error | AC | nginx, wordpress (AC) |
| error-establishing-database-connection | Spoke | error establishing a database connection | AC | xampp, wordpress (AC) |
| dns-probe-finished-nxdomain | Spoke | dns_probe_finished_nxdomain | AC | android, chrome (AC) |
| too-many-redirects | Spoke | err_too_many_redirects | AC | safari, iphone (AC) |
| ssl-certificate-errors | Spoke | your connection is not private | AC | err_ssl_protocol_error, ssl expired (AC) |
| hosting-account-suspended | Spoke | this account has been suspended | Not found | |
| **Domains** | | | | |
| connect-domain-to-hosting | Pillar | connect domain to hosting | AC | dns propagation time, cname vs a record (AC) |
| domain-renewal-cost | Spoke | domain price in india | AC | domain hosting 18,100 KS; renewal price (AC) |
| transfer-domain | Spoke | domain transfer | AC | godaddy to hostinger, code, charges (AC) |
| **Email** | | | | |
| email-going-to-spam | Pillar | emails going to spam | AC | instead of inbox (AC) |
| spf-dkim-dmarc | Spoke | spf dkim dmarc | AC | spf record for google workspace (AC) |
| business-email | Spoke | business email | AC | domain email hosting 6,600 SP; mx record for google workspace (AC) |
| **WordPress and speed** | | | | |
| slow-website | Pillar | why is my website slow | AC | wordpress slow loading, slow admin (AC) |
| woocommerce-hosting | Spoke | woocommerce hosting | Not found | ecommerce hosting 3,200 AT; wordpress hosting 40,500 KS |
| move-website-no-downtime | Spoke | migrate wordpress site to new host | AC | manually, hostinger (AC) |
| **Servers and apps** | | | | |
| choose-a-vps | Pillar | how much ram for server | AC | best vps server 9,900 SP |
| vps-in-india | Spoke | vps hosting india | AC | cheap vps india (AC) |
| secure-linux-server | Spoke | how to secure a vps | AC | ssh connection refused port 22 (AC) |
| deploy-nextjs | Spoke | deploy nextjs app | AC | free, vps, cloudflare (AC) |
| free-backend-hosting | Spoke | free backend hosting | AC | without credit card, for students (AC) |
| vercel-vs-netlify-vs-cloudflare | Spoke | vercel vs netlify | AC | pricing, free tier (AC) |

## Second batch, from the keyword list supplied on 24 December 2026

The list was described as difficulty (KD) under 10. That was not checked with a tool. The last column is from looking at who ranks in US results.

| Page | Main keyword | Also covers | How the results look |
|---|---|---|---|
| wordpress-hosting | wordpress hosting | managed wordpress hosting | Very hard, big brands |
| best-web-hosting | best web hosting | web hosting company | Very hard, big publishers |
| dedicated-hosting | dedicated hosting | | Hard to medium |
| woocommerce-hosting (improved) | woocommerce hosting | | Hard to medium |
| shared-vs-vps (improved) | vps vs shared hosting | | Medium, generic host blogs |
| a2-hosting-review | a2 hosting review | a2 hosting | Hard |
| a2-hosting-coupon | a2 hosting coupon | a2 hosting promo code | Medium |
| hosting-reviews | hosting reviews | uploadblogreview, programgeeks | Easy, low value |
| game-server-hosting | Main page of the game cluster | | Host blogs |
| abiotic-factor-server-hosting | hosting for abiotic factor | | Best chance |
| godlike-hosting | godlike server hosting | | Medium |
| pine-hosting | pine hosting | | Brand search |
| zap-hosting | zap hosting | | Hard, brand holds it |

Re-check in January 2027: Godlike, Survival Servers and Nodecraft sale prices, and hosting.com's Starter price in its own cart.

## What to expect

Short words like "web hosting" are held by very big companies. A new site will not rank for them soon. Longer ones (exact error text, "in india", "x vs y") are the realistic first wins, and they feed links and trust to the pillars.

## Linking rules

Updated 28 December 2026. `npm run content` checks the first three.

- Every guide links in its text to the main guide of its topic (`main` in `lib/topics.ts`), and to at least 3 guides in all. This replaces the "Pillar" labels in the tables above.
- At least 3 other guides link to every guide from their text.
- Guides about buying, comparing or VPS link to a `/providers` page.
- Error guides have no main guide. Each links to the error or fix a reader meets next.
- Links between clusters only when the reader's next problem lives there.
- Link words describe the page. No "click here", and not the same exact phrase each time.
- Tool pages list the guides that use them (the `tools` field), plus the hand-picked ones in `lib/reading.ts`. Social and writing tools have none, because no guide fits.
- "Related tools" shows the next six in the subject, going round, so every tool gets links.

## Trust pages

`/about`, `/how-we-check`, `/contact` and `/privacy`. Author name and contact address are in `lib/author.ts`. Every guide and host page shows the author, the date and how facts are checked. Keep `/how-we-check` true: if the way of working changes, change the page.

## Next pages, only if they can add something real

504 gateway timeout, 403 forbidden, wordpress white screen, wordpress backup, hostinger vs godaddy, best web hosting in india. Host profiles in `content/hosts` are still empty.

## Upkeep

Prices and limits were read in December 2026. Re-check them every three months, and `updated` should change only when the text did. Let's Encrypt lifetimes change on 10 February 2027 (ssl-certificate-errors).

Sources: https://www.keysearch.co/top-keywords/web-hosting-keywords , https://adtargeting.io/industry/web-hosting-keywords , https://www.seopital.co/blog/the-best-web-hosting-seo-keywords
