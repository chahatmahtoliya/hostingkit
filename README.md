# HostingKit

Free tools for domains, DNS, SSL, email and websites, explained in plain words. Includes a hosting provider directory, beginner guides and search. No sign-up.

Built with Next.js 16 and React 19, and made to run on Cloudflare Workers.

## What's inside

- **204 tools** across domains and DNS, server and network, website response, security, email, SEO, social media, speed, developer helpers, writing and calculators.
- **Check anything:** paste a domain, web address, IP address, email, JSON or login token on the home page and the matching checks run together.
- **Typed commands** such as `mx: gmail.com`, `spf: example.com` or `tcp: example.com:443`.
- **Hosting directory** with filters and side-by-side comparison.
- **Guides and glossary** for people new to hosting.
- **Search** across all of it (`Ctrl` `K`).

## Run it

Needs Node.js and npm.

```bash
npm install
npm run dev       # http://localhost:3100
npm run preview   # Cloudflare's runtime, as it will behave when deployed
```

To keep memory use low, `npm run dev` does not start Cloudflare's local runtime, so the screenshot tool says it is unavailable there. Use `npm run preview`, or set `CF_DEV=1` before `npm run dev`.

## Deploy to Cloudflare

Use **Workers**, not static Pages: the tools need server code.

1. Use the Workers Paid plan (see [Limits](#limits)).
2. `npx wrangler login`
3. Set your address and deploy:

   ```bash
   SITE_URL=https://your-domain.com npm run deploy
   ```

   PowerShell:

   ```powershell
   $env:SITE_URL="https://your-domain.com"; npm run deploy
   ```

`SITE_URL` is used for canonical links and the sitemap. The Cloudflare adapter does not fully support Windows, so for production prefer Cloudflare's Git-connected builds (Linux), with build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy` and `SITE_URL` as a build variable.

## Settings

Optional keys (`npx wrangler secret put NAME`, or `.env.local` for `npm run dev`):

| Name | Enables |
| --- | --- |
| `PAGESPEED_API_KEY` | Page Speed Checker (Google's keyless quota is usually used up) |
| `SAFE_BROWSING_API_KEY` | Automatic Safe Browsing results. Google's free API is for non-commercial use; check the terms |

The Website Screenshot Tool needs Browser Rendering enabled on your account.

**Visit tracking:** production builds load Microsoft Clarity. Before deploying your own copy, change or remove the project ID in `components/Clarity.tsx`.

**Affiliate links:** providers marked `affiliate` in `lib/data.ts` are listed first and labelled. Replace those links with your own.

## Limits

- 30 tool checks per visitor per minute (`wrangler.jsonc`).
- Free plan: 50 outgoing requests and 10 ms CPU per request. Broken Link and Page Size checks can exceed this, so use Workers Paid.
- Cloudflare blocks sockets to port 25 and to Cloudflare's own addresses.
- No traceroute; ping is a TCP connection time.
- Backlink, AI detector and traceroute pages explain instead of checking. Plagiarism gives search links, not a score.
- Third-party services with their own limits and terms: ipwho.is, HackerTarget, Cert Spotter, LanguageTool, W3C validators, Have I Been Pwned, api.ipify.org. Check their terms before running ads or heavy traffic.

## Where things are

| Path | Holds |
| --- | --- |
| `app/` | Pages, the tool API (`app/api/tools/[id]`) and styles (`globals.css`) |
| `components/` | Interface pieces |
| `lib/data.ts` | Brand name, providers, guides, glossary |
| `lib/catalog.ts`, `lib/packs/` | Tool names, inputs and help text |
| `lib/local.ts` | Tools that run in the browser |
| `lib/server/` | Tools that run on the server; outbound requests are guarded in `net.ts` |

`next` is pinned to 16.4.6: 16.5.0 failed on every page with the Cloudflare adapter.

## Scraped provider plans and media

`npm run scrape` visits every provider in `lib/data.ts`, reads its public pricing page with Playwright and writes:

| Path | Holds |
| --- | --- |
| `data/providers/<id>.json` | Plans, prices, features, offers, specs, price blocks and tables |
| `data/providers/index.json` | One summary row per provider |
| `data/providers/REPORT.md` | What worked, what did not, and why |
| `public/media/providers/<id>/` | Logo, Open Graph image, home and pricing screenshots |

```bash
npm run scrape                    # all providers, about 10–15 minutes
npm run scrape -- hostinger vultr # just these two
```

Prices are a snapshot, not a feed: each record keeps the source URL, capture time and a screenshot. See `data/providers/README.md` for the record shape and known problem pages. The scraped data is not wired into the interface yet.

Planned work is in [ROADMAP.md](ROADMAP.md).
