# Writing content for HostingKit

Readers are about to buy hosting, or run a website or app and something is in their way.
Many are in India; many are not. They arrive from a search with one question.

- A guide is `content/guides/<id>.ts`: `import type { Guide } from "../types"; const guide: Guide = {...}; export default guide;`
- A host profile is `content/hosts/<id>.ts`, the same way with `Host`.
- `npm run content` checks everything and rebuilds the index. `node scripts/content.mjs check <id> <id>` checks only those and writes nothing.

## What makes a page worth publishing

Each page must contain something the reader cannot get from the first generic result:
exact error text, the real menu path, a working command or config, a price with its renewal,
a documented limit with its number, a decision table with thresholds, worked arithmetic.
If a paragraph would be equally true on any hosting blog, cut it.

1. **Answer first.** `answer` fully answers the question. Detail follows.
2. **Diagnose, then fix.** Say how to tell which cause applies before listing fixes; put the likeliest cause first.
3. **Numbers need a source.** Prices, limits, policies and dates come from the vendor's own page, opened while writing and listed in `sources`. Can't confirm it? Leave it out, or say it could not be confirmed. Never estimate a price.
4. **Date what changes.** Write "as of December 2026" beside prices and limits.
5. **Say the cost.** Tell the reader when a cheaper or free option is enough, or when not to buy.

## Honesty rules

- Never write "we tested", "in our experience", "our customers" or invent benchmarks, ratings, reviews, quotes, people or statistics. This site has not run tests. "Hostinger's terms say" is fine; "users love" is not.
- Reports from forums are reports: "people on r/webhosting describe...", with the link.
- Hostinger is an affiliate partner. It gets no softer treatment: name its drawbacks and recommend a competitor where that fits better.
- Do not put affiliate or referral links in content.
- Commands that can lose data, lock someone out or cause downtime need a `warn` block before them.

## Style

Plain English, short sentences, second person. Explain a term the first time. British-neutral spelling.
Headings say what the section tells you ("Why the price triples in year two"), not "Overview", "Introduction" or "Conclusion".
No em dashes. No "in today's digital world", "look no further", "seamless", "robust", "delve", "game-changer", "unlock", "elevate", "whether you're".
Most guides land between 700 and 1600 words. Stop when the question is answered. Length is not a goal.

## Search

- One page per question. Check the other ids before writing so two pages don't compete.
- `seoTitle` up to 60 characters, starting with the words people type. `description` 110 to 158 characters.
- Links: every guide links in its text to the main guide of its topic (`main` in `lib/topics.ts`) and at least 3 guides in all. At least 3 other guides link to it. Guides about buying, comparing or VPS also link to a `/providers` page. `npm run content` fails otherwise.
- `lib/reading.ts` holds the guides shown on provider pages and extra guides for tool pages.
- A link-only edit does not change `updated`.
- Sources are followed links. Add `nofollow: true` to a source you examined but don't vouch for.
- Link to other guides, hosts (`/hosts/<id>`) and tools (`/tools/<id>`) where the reader would want them next, using descriptive link text.
