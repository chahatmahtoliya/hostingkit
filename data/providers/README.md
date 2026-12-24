# Scraped provider data

One JSON file per provider in the site's directory, captured from public pricing
pages with `npm run scrape`. Images and screenshots live in
`public/media/providers/<id>/`.

| File | Holds |
| --- | --- |
| `<id>.json` | Everything captured for one provider |
| `index.json` | One row per provider: status, plan count, media paths |
| `REPORT.md` | Human-readable run summary, including failures |
| `PLANS.md` | Every detected plan and price, grouped by provider |
| `PLANS.html` | The same set as a visual contact sheet with screenshots |
| `README.md` | This file |

`PLANS.md` and `PLANS.html` are built by `npm run plans`; the rest by
`npm run scrape`. Logos and Open Graph images keep their real format
(`.svg`, `.png`, `.jpg`, `.webp`, `.avif`, `.gif`, `.ico`), so read the path
from the JSON rather than assuming an extension.

## Record shape

```jsonc
{
  "id": "hostinger",
  "name": "Hostinger",
  "url": "https://www.hostinger.com/in?REFERRALCODE=...", // as listed on the site
  "types": ["shared", "wordpress", "vps", "domain"],
  "regions": ["in", "apac", "eu", "na"],
  "scrapedAt": "2026-12-09T10:01:24.719Z",
  "status": "ok",                  // ok | partial | error
  "notes": [],
  "pricingUrl": "https://www.hostinger.com/pricing",
  "finalUrl": "https://www.hostinger.com/pricing",
  "homeStatus": 200,
  "pricingStatus": 200,
  "httpStatus": 200,
  "currency": "USD",
  "meta": { "title": "", "description": "", "canonical": "" },
  "headings": { "h1": [], "h2": [] },
  "plans": [
    {
      "name": "Premium",
      "price": "$1.99",
      "listPrice": "$12.99",
      "billingPeriod": "mo",
      "otherPrices": [],
      "badge": "85% off",
      "tagline": "Run websites smoothly.",
      "features": ["3 websites", "20 GB SSD storage"],
      "cta": { "text": "Choose plan", "href": "https://..." },
      "rawText": "short excerpt of the card"
    }
  ],
  "priceBlocks": [                 // safety net for pages without clean cards
    { "price": "$5", "section": "Bundles", "context": "$5 USD/mo 0.5 GB Memory ..." }
  ],
  "tables": [                      // raw pricing tables, row by row
    ["Plan", "Price", "RAM"]
  ],
  "offers": ["30-day money-back guarantee", "Free domain"],
  "specs": [{ "label": "RAM", "values": ["6 GB"] }],
  "media": {
    "logo": "media/providers/hostinger/logo.svg",
    "ogImage": "media/providers/hostinger/og.jpg",
    "homeScreenshot": "media/providers/hostinger/home.jpg",
    "pricingScreenshot": "media/providers/hostinger/pricing.jpg"
  },
  "bodySample": "first 1200 characters of the page"
}
```

`status` is `ok` when plans were read and both pages loaded, `partial` when one
page failed or no plan cards were found (look at `priceBlocks` and `tables`),
and `error` when the pricing page could not be read at all.

## Before publishing a price

Prices are region-dependent, change weekly and often assume a long prepaid
term. Every record keeps `scrapedAt`, `pricingUrl` and a screenshot of the page
so a figure can be checked. Do not treat this data as a live feed.

A few pages are deliberately hard to read:

- **Vultr** sits behind a Cloudflare check on some visits; a run can return the
  challenge page instead of prices.
- **AWS, Google Cloud and Azure** price by usage, not by plan card. Their
  records are richer in `tables` and `priceBlocks` than in `plans`.
- **Equinix** sells colocation by quote, so it has no published plan prices.
- **Porkbun** lists domain extensions rather than hosting plans.
- **SiteGround** uses `.htm` URLs; the pricing page is `web-hosting.htm`.
