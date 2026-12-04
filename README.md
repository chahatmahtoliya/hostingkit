# HostingKit

Next.js site for hosting, servers and domains: 204 tools with plain-language help, a provider directory, guides and search. Built to run on Cloudflare Workers.

## Run it

```bash
npm install
npm run dev       # http://127.0.0.1:3100
npm run preview   # Cloudflare's runtime, as it will behave when deployed
```

To keep memory use low, `npm run dev` does not start Cloudflare's local runtime, so the screenshot tool says it is unavailable there. Use `npm run preview`, or set `CF_DEV=1` before `npm run dev`.

## Deploy to Cloudflare

Use **Workers**, not static Pages: the tools need server code.

1. Use the Workers Paid plan (see "Limits").
2. `npx wrangler login`
3. Set your address and deploy:
   `SITE_URL=https://your-domain.com npm run deploy`
   (PowerShell: `$env:SITE_URL="https://your-domain.com"; npm run deploy`)

`SITE_URL` is used for canonical links and the sitemap. The Cloudflare adapter does not fully support Windows, so for production prefer Cloudflare's Git-connected builds (Linux), with build command `npx opennextjs-cloudflare build`, deploy command `npx opennextjs-cloudflare deploy` and `SITE_URL` as a build variable.

Optional keys (`npx wrangler secret put NAME`, or `.env.local` for `npm run dev`):

| Name | Enables |
| --- | --- |
| `PAGESPEED_API_KEY` | Page Speed Checker (Google's keyless quota is usually used up) |
| `SAFE_BROWSING_API_KEY` | Automatic Safe Browsing results. Google's free API is for non-commercial use; check the terms |

The Website Screenshot Tool needs Browser Rendering enabled on your account.

## Limits

- Free plan: 50 outgoing requests and 10 ms CPU per request. Broken Link and Page Size checks can exceed this, so use Workers Paid.
- Cloudflare blocks sockets to port 25 and to Cloudflare's own addresses.
- No traceroute; ping is a TCP connection time.
- Backlink, AI detector and traceroute pages explain instead of checking. Plagiarism gives search links, not a score.
- Third-party services with their own limits and terms: ipwho.is, HackerTarget, Cert Spotter, LanguageTool, W3C validators, Have I Been Pwned, api.ipify.org. Check their terms before running ads or heavy traffic.

## Where things are

- `lib/data.ts` providers, guides, glossary
- `lib/catalog.ts` tool names, inputs and help text
- `lib/local.ts` browser tools
- `lib/server/` server tools; all outbound requests are guarded in `net.ts`
- `next` is pinned to 16.4.6: 16.5.0 failed on every page with the Cloudflare adapter

Older versions are kept locally in `_backup*/` folders, which are not committed.
