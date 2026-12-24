// Scrapes the providers listed in assets/js/data.js.
//
// For every provider it visits the pricing page (or the closest equivalent),
// records the page metadata, headings, plan cards, prices, offers and specs,
// and downloads the logo, Open Graph image and screenshots of the home and
// pricing pages.
//
// Output:
//   data/providers/<id>.json   one record per provider
//   data/providers/index.json  summary of every record
//   data/providers/REPORT.md   human-readable run report
//   media/providers/<id>/logo.*, og.*, home.jpg, pricing.jpg
//
// Run: npm run scrape
//      npm run scrape -- hostinger kinsta vultr   (subset)
//
// Only public marketing pages are read. Prices change often: every record keeps
// the URL and the capture time so a figure can be checked before it is used.

import { chromium } from "playwright";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DATA = join(ROOT, "data", "providers");
const MEDIA = join(ROOT, "public", "media", "providers");

// Pricing pages, checked by hand. Where a provider sells several product lines
// the page that holds the plans a visitor compares first is used.
const PRICING = {
  hostinger: "https://www.hostinger.com/pricing",
  bluehost: "https://www.bluehost.com/hosting/shared",
  siteground: "https://www.siteground.com/web-hosting.htm",
  dreamhost: "https://www.dreamhost.com/hosting/shared/",
  hostgator: "https://www.hostgator.com/pricing",
  kinsta: "https://kinsta.com/pricing/",
  wpengine: "https://wpengine.com/plans/",
  digitalocean: "https://www.digitalocean.com/pricing/droplets",
  linode: "https://www.linode.com/pricing/",
  vultr: "https://www.vultr.com/pricing/",
  hetzner: "https://www.hetzner.com/cloud/",
  ovhcloud: "https://www.ovhcloud.com/en/web-hosting/",
  contabo: "https://contabo.com/en/vps/",
  e2e: "https://www.e2enetworks.com/pricing",
  aws: "https://aws.amazon.com/lightsail/pricing/",
  gcp: "https://cloud.google.com/pricing",
  azure: "https://azure.microsoft.com/en-us/pricing/details/virtual-machines/linux/",
  equinix: "https://www.equinix.com/solutions/colocation",
  cloudflare: "https://www.cloudflare.com/plans/",
  vercel: "https://vercel.com/pricing",
  netlify: "https://www.netlify.com/pricing/",
  "github-pages": "https://github.com/pricing",
  render: "https://render.com/pricing",
  namecheap: "https://www.namecheap.com/hosting/",
  godaddy: "https://www.godaddy.com/hosting/web-hosting",
  porkbun: "https://porkbun.com/products/domains",
};

const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

// lib/data.ts keeps the providers as a JSON array assigned to a typed const,
// so the array can be read without a TypeScript loader.
const source = await readFile(join(ROOT, "lib/data.ts"), "utf8");
const match = source.match(/export const providers: Provider\[\] = (\[[\s\S]*?\n\]);/);
if (!match) throw new Error("Could not find the providers array in lib/data.ts");
const allProviders = JSON.parse(match[1]).map((p) => {
  const u = new URL(p.url);
  u.search = ""; // referral codes belong in the site, not in the scrape
  return { ...p, scrapeUrl: u.href };
});
const providers = only.length ? allProviders.filter((p) => only.includes(p.id)) : allProviders;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const abs = (href, base) => { try { return new URL(href, base).href; } catch { return null; } };

// Runs in the page: pulls plan cards, price context and pricing tables out of the
// rendered DOM. Marketing pages use wildly different markup, so this leans on
// signals that repeat across them: a call-to-action, a price and a heading
// inside the same small box.
function inPageExtract() {
  const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
  const MONEY_ALL = /(?:₹|Rs\.?\s?|INR\s?|\$|US\$|€|£)\s?\d[\d,.]*|\d[\d,.]*\s?(?:₹|\$|€|£)/gi;
  const MONEY_ONE = /(?:₹|Rs\.?\s?|INR\s?|\$|US\$|€|£)\s?\d[\d,.]*|\d[\d,.]*\s?(?:₹|\$|€|£)/i;
  const money = (s) => clean(s).match(MONEY_ALL) || [];
  const CTAS = /(choose plan|choose a plan|choose your plan|get started|start now|start free|start for free|start building|start deploying|deploy now|create instance|create account|try for free|try it free|buy now|select plan|order now|sign up|deploy|add to cart|claim deal|subscribe|upgrade now|upgrade to|contact sales|start a free trial|free trial|start trial|get a demo|order now|configure|select this plan|choose this plan|get this plan)/i;
  const BAD_NAME = /^(cyber|black friday|deal|daily|weekly|monthly|annual|annually|biennial|triennial|quarterly|hourly|included|free trial|\d+\s*(?:months?|years?|yr)|today|most popular|best value|recommended|save\b|special offer|limited time|starting at|get .*deal|plans?|pricing|compare|features)$|%\s*off$|\boff$/i;
  const FEATURE_NOISE = /^(today you pay|renews? at|cyber week|special offer|\d+%\s*off|save \d+%|features included|learn more|choose plan|get started|start now|cancel anytime|billed|free domain|money-back|for the (?:first|next) \d+ months|excl\. VAT|incl\. VAT)/i;

  const priceEls = [...document.querySelectorAll("body *")].filter((el) => {
    if (el.closest("header, nav, footer, script, style, select")) return false;
    const t = clean(el.textContent);
    if (!t || t.length > 70 || !MONEY_ONE.test(t)) return false;
    if (/^(free|included)$/i.test(t)) return false;
    // Keep the innermost element that holds the price, not every ancestor.
    return ![...el.children].some((c) => money(c.textContent).length);
  });

  const hasCta = (n) => [...n.querySelectorAll("a,button")].some((a) => CTAS.test(clean(a.innerText || a.textContent)));

  function cardFor(el) {
    let node = el;
    for (let i = 0; i < 9; i++) {
      node = node.parentElement;
      if (!node || node === document.body) return null;
      const text = clean(node.innerText);
      if (!money(text).length) continue;
      if (text.length > 2600) return null;
      const box = node.getBoundingClientRect();
      if (box.width < 130 || box.height < 60) continue;
      // A plan card is a narrow box. Wide boxes are comparison grids where
      // several plans share one container.
      const titled = node.querySelector("h2,h3,h4,h5,h6,strong,b,[class*='plan-name'],[class*='plan-title'],[class*='pricing-name'],[class*='tier-name']");
      const billed = /\/\s*(?:mo|month|yr|year|hr|hour)\b|per\s+(?:month|year)/i.test(text);
      if (text.length < 1900 && box.width <= 780 && hasCta(node) && (titled || billed)) return node;
      if (node.querySelectorAll("li").length >= 3 && text.length < 1400 && box.width <= 780) return node;
    }
    return null;
  }

  function parseCard(card, fallbackPrice) {
    if (!card) return null;
    const txt = (el) => clean(el.innerText || el.textContent);
    const text = card.innerText || card.textContent || "";
    const lines = text.split("\n").map(clean).filter(Boolean);
    const headings = [...card.querySelectorAll("h2,h3,h4,h5,h6")].map(txt).filter(Boolean);
    // A hero banner also carries a price ("From $3.99/mo") and a button, but it
    // is not a plan; the real cards below it are.
    if (!headings.length && text.length > 400 && /from\s*(?:₹|Rs\.?|\$|€|£)\s?[\d.,]+\s*\/\s*(?:mo|month)/i.test(text)) return null;
    let named =
      card.querySelector("[data-plan],[data-plan-name],[data-product]")?.getAttribute("data-plan") ||
      card.querySelector("[data-plan-name]")?.getAttribute("data-plan-name") ||
      headings.find((t) => t.length <= 40 && !BAD_NAME.test(t)) ||
      lines.find((l) => l.length <= 40 && !BAD_NAME.test(l) && !money(l).length && !CTAS.test(l)) ||
      "";
    // Some headings include the price, e.g. "Pro $20 /mo".
    named = clean(String(named).replace(/\s*(?:₹|Rs\.?|INR|\$|US\$|€|£)\s?\d[\d,.]*.*$/i, ""));

    let prices = [];
    for (const p of money(text)) if (!prices.includes(p)) prices.push(p);
    // Animated price counters split the figure across elements ("5" + "76 €"),
    // leaving a two-digit fragment. Drop those when a whole price exists.
    const whole = prices.filter((p) => /^[^\d]/.test(p) || String(p).replace(/[^\d]/g, "").length >= 3);
    if (whole.length) prices = whole;
    if (!prices.length && fallbackPrice) prices.push(clean(fallbackPrice));
    if (!prices.length) return null;

    // Prefer the price that carries a billing period: that is the advertised
    // rate. The higher one, when present, is the list or renewal price. Prices
    // are compared without spaces because cards mix "$ 1.99" and "$1.99/mo".
    const compact = text.replace(/\s+/g, "");
    let price = prices[0];
    for (const p of prices) {
      const cp = p.replace(/\s+/g, "");
      const at = compact.indexOf(cp);
      if (at < 0) continue;
      const after = compact.slice(at + cp.length, at + cp.length + 9);
      if (/^\/(?:mo|month|yr|year|hr|hour)/i.test(after)) { price = p; break; }
    }
    const priceNum = (p) => Number(String(p).replace(/[^\d.]/g, "")) || 0;
    let listPrice = prices.find((p) => p !== price && priceNum(p) > priceNum(price)) || null;
    let promoPrice = null;
    // "$0 for the first month, then $30" is not a free plan.
    if (priceNum(price) === 0 && listPrice && priceNum(listPrice) > 0) {
      promoPrice = price;
      price = listPrice;
      listPrice = null;
    }
    const periodMatch = text.match(/\/(?:\s*)(mo|month|yr|year|hr|hour)\b/i);
    const billingPeriod = periodMatch ? periodMatch[1].toLowerCase().replace(/^month$/, "mo").replace(/^year$/, "yr").replace(/^hour$/, "hr") : null;

    // Cards whose title is really a button ("Learn more") or a badge
    // ("Save up to 77%") are stripped back to the words before the price.
    const JUNK_NAME = /^(save\b|learn more|see plans?|compare|choose|select|get started|start now|order|buy|\/|starting (?:at|from)|from\b|as low as|view (?:plans|pricing))/i;
    if (named && JUNK_NAME.test(named)) named = "";
    // "From $3.99/mo" is a banner, never a plan's own price.
    const priceAt = text.indexOf(price);
    if (priceAt > 0 && /from\s*$/i.test(text.slice(Math.max(0, priceAt - 10), priceAt))) return null;

    // Fall back to the closest short line above the price: cards often start
    // with a button or a "Learn more about X" link before the real plan name.
    if (!named) {
      const at = text.indexOf(price);
      const before = (at > 0 ? text.slice(0, at) : "").split("\n").map(clean).filter(Boolean).reverse();
      for (const line of before.slice(0, 6)) {
        const t = clean(
          line
            .replace(/^learn more\b[^a-z0-9]*/i, "")
            .replace(/^about\s+/i, "")
            .replace(/[.:]+$/, "")
        );
        if (!t || /^learn more$/i.test(t) || t.length > 40 || money(t).length || CTAS.test(t) || BAD_NAME.test(t)) continue;
        // Renewal and billing lines sit right above the price but are not names.
        if (/^(from|starting at|as low as|auto-?renews?|renews?|billed|per\b)|\b(?:renews?|billed)\s+at$/i.test(t)) continue;
        named = t;
        break;
      }
    }
    // "Free forever." is a tagline, not a plan name.
    named = clean(named.replace(/\s+forever\.?$/i, ""));
    // A bare number is a badge ("5") rather than a plan name; the call to
    // action usually links to the product page, whose slug names the plan.
    if (!named || /^\d+$/.test(named)) {
      const href = card.querySelector("a[href]")?.href || "";
      const seg = href.split("?")[0].split("#")[0].split("/").filter(Boolean).pop() || "";
      const fromHref = clean(seg.replace(/[-_]+/g, " ").replace(/\b(en|upsell|signup|checkout|cart|pricing)\b/gi, ""))
        .replace(/\bvps\b/gi, "VPS").replace(/\b\w/g, (c) => c.toUpperCase());
      if (fromHref.length >= 3 && fromHref.length <= 40) named = fromHref;
      else if (/^\d+$/.test(named)) named = "";
    }

    let features = [...card.querySelectorAll("li")]
      .map(txt)
      .filter((t) => t.length > 2 && t.length < 140 && !FEATURE_NOISE.test(t) && !CTAS.test(t));
    if (features.length < 2) {
      features = lines.filter((l) =>
        l.length > 2 && l.length < 120 && !money(l).length && !CTAS.test(l) && !FEATURE_NOISE.test(l) &&
        !/billed|renews?|today you pay|money-back|cancel anytime|per (?:month|year)|^\//i.test(l)
      );
    }
    // Add the specs that often sit in the card but outside its list items.
    const specFeats = [];
    const smem = text.match(/(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:of\s+)?(?:RAM|Memory)/i);
    const scpu = text.match(/(\d+)\s*vCPUs?/i);
    const sdisk = text.match(/(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:SSD|NVMe|Disk|Storage)/i);
    const straffic = text.match(/(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:Transfer|Bandwidth|Traffic)/i);
    if (smem) specFeats.push(`${smem[1]} ${smem[2].toUpperCase()} RAM`);
    if (scpu) specFeats.push(`${scpu[1]} vCPU`);
    if (sdisk) specFeats.push(`${sdisk[1]} ${sdisk[2].toUpperCase()} SSD`);
    if (straffic) specFeats.push(`${straffic[1]} ${straffic[2].toUpperCase()} transfer`);
    for (const f of specFeats) if (!features.includes(f)) features.push(f);
    const cta = [...card.querySelectorAll("a[href]")].find((a) => CTAS.test(clean(a.innerText || a.textContent)));
    const badge = [...card.querySelectorAll("span,div,small,p")]
      .map((e) => clean(ownText(e)))
      .find((t) => /save|%\s*off|discount|deal|coupon|free domain/i.test(t) && t.length < 60) || "";

    return {
      name: named || null,
      price,
      listPrice,
      promoPrice,
      billingPeriod,
      otherPrices: prices.filter((p) => p !== price).slice(0, 3),
      badge: badge || null,
      tagline: lines.find((l) => l !== named && l.length > 15 && l.length < 120 && !money(l).length && !CTAS.test(l) && !FEATURE_NOISE.test(l)) || null,
      features: [...new Set(features)].filter((f) => f !== named && f !== price).slice(0, 20),
      cta: cta ? { text: clean(cta.innerText || cta.textContent).slice(0, 60), href: cta.href } : null,
      rawText: clean(text).slice(0, 600),
    };
  }

  const plans = [];
  const seen = new Set();
  const add = (p) => {
    if (!p) return;
    const key = p.name
      ? `${p.name}|${String(p.price).replace(/\s+/g, "")}`.toLowerCase()
      : `${String(p.price).replace(/\s+/g, "")}|${p.rawText.slice(0, 80)}`.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    plans.push(p);
  };

  // CTA-first: a "choose plan" button almost always sits inside a plan card.
  const ctas = [...document.querySelectorAll("a,button")].filter((a) =>
    CTAS.test(clean(a.innerText || a.textContent)) && !a.closest("header, nav, footer")
  );
  for (const cta of ctas.slice(0, 90)) {
    add(parseCard(cardFor(cta), ""));
    if (plans.length >= 30) break;
  }

  // Price-first: catches cards whose button says something unusual. Only used
  // when the CTA pass found nothing, otherwise it pulls in whole compare grids.
  if (!plans.length) {
    for (const pe of priceEls.slice(0, 120)) {
      add(parseCard(cardFor(pe), clean(pe.textContent)));
      if (plans.length >= 30) break;
    }
  }

  // Plan-class pass: sliders keep every slide in the DOM but hide the ones
  // that are off screen, so the CTA pass only sees the first. Look for boxes
  // whose class says plan/package/pricing and read them directly.
  if (plans.length < 3) {
    const PLAN_CLASS = '[class*="plan"],[class*="pricing"],[class*="package"],[class*="tier"],[class*="price"]';
    const CARD_CLASS = '[class*="plan-card"],[class*="pricing-card"],[class*="price-card"],[class*="package-card"],[class*="tier-card"],[class*="plan-box"],[class*="plan-slider__component"],[class*="pricing-plan"]';
    const boxes = [...document.querySelectorAll(PLAN_CLASS)].filter((el) => {
      if (el.closest("header, nav, footer") || el.tagName === "HTML" || el.tagName === "BODY") return false;
      const t = clean(el.innerText || el.textContent);
      if (t.length > 1800 || !money(t).length) return false;
      // Add-on widgets (extra site, extra disk) also sit in "price" boxes; a
      // real plan has its own sign-up button.
      if (!hasCta(el)) return false;
      if (!el.querySelector("h2,h3,h4,h5,h6,strong,b")) return false;
      return ![...el.querySelectorAll(CARD_CLASS)].some((c) =>
        c !== el && money(clean(c.innerText || c.textContent)).length && c.querySelector("h2,h3,h4,h5,h6,strong,b"));
    });
    for (const box of boxes.slice(0, 50)) add(parseCard(box, ""));
  }

  // Every price with a short surrounding context. This is the safety net for
  // dense pricing tables where a "card" is not a clean box.
  function nearestHeading(el) {
    let node = el;
    for (let depth = 0; depth < 8 && node; depth++) {
      let prev = node.previousElementSibling;
      for (let i = 0; i < 6 && prev; i++) {
        const h = /^H[1-4]$/.test(prev.tagName) ? prev : prev.querySelector("h1,h2,h3,h4");
        if (h) { const t = clean(h.innerText); if (t.length > 1 && t.length < 80) return t; }
        prev = prev.previousElementSibling;
      }
      node = node.parentElement;
    }
    return null;
  }

  const priceBlocks = [];
  const blockSeen = new Set();
  for (const pe of priceEls.slice(0, 160)) {
    let box = pe;
    for (let i = 0; i < 4 && box.parentElement; i++) {
      const t = clean(box.parentElement.innerText);
      box = box.parentElement;
      if (t.length >= 40) break;
    }
    const context = clean(box.innerText).slice(0, 260);
    if (!context || context.length < 12) continue;
    const key = `${clean(pe.textContent)}|${context.slice(0, 120)}`;
    if (blockSeen.has(key)) continue;
    blockSeen.add(key);
    priceBlocks.push({ price: clean(pe.textContent), section: nearestHeading(pe), context });
    if (priceBlocks.length >= 60) break;
  }

  // Some cloud pages list bundles as "price + specs" rows without a card or a
  // button. Turn those into plans so the specs are not lost.
  if (!plans.length) {
    for (const b of priceBlocks) {
      // Renewal and tax lines are not plan prices.
      if (b.price.length > 24 || /ex\. taxes|excl\.|incl\.|then|renew|for \d+ months/i.test(b.price)) continue;
      const ctx = b.context;
      const feats = [];
      const mem = ctx.match(/(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:Memory|RAM)/i);
      const cpu = ctx.match(/(\d+)\s*vCPUs?/i);
      const disk = ctx.match(/(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:SSD|NVMe|Disk|Storage)/i);
      const transfer = ctx.match(/(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:Transfer|Bandwidth|Traffic)/i);
      if (mem) feats.push(`${mem[1]} ${mem[2].toUpperCase()} memory`);
      if (cpu) feats.push(`${cpu[1]} vCPU`);
      if (disk) feats.push(`${disk[1]} ${disk[2].toUpperCase()} SSD`);
      if (transfer) feats.push(`${transfer[1]} ${transfer[2].toUpperCase()} transfer`);
      // Sites that label plan rows with "Websites / Email / Disk" instead of
      // CPU and RAM still carry useful features in the context line.
      const labelled = [
        /Websites?\s+(?:up to\s+)?(?:Unlimited|[\d,]+)/i,
        /Email addresses?\s+(?:Unlimited|[\d,]+)/i,
        /Disk space[^.]{0,40}?\d+(?:[.,]\d+)?\s*(?:GB|TB)/i,
        /Databases?\s+(?:Unlimited|[\d,]+)/i,
      ].map((re) => ctx.match(re)?.[0]).filter(Boolean).map((s) => clean(s));
      for (const f of labelled) if (!feats.includes(f)) feats.push(f);

      const monthly = /(?:\/|per\s+)month/i.test(ctx);
      if (feats.length < 2 && !(b.section && monthly)) continue;
      const per = ctx.match(/\/(?:\s*)(mo|month|yr|year|hr|hour)\b/i) || (monthly ? [null, "mo"] : null);
      // Use the section heading when it names the product, otherwise name the
      // bundle by its memory so twenty AWS rows are distinguishable.
      const bundleName =
        b.section && b.section.length <= 40 && !/^(bundles?|pricing|plans?|compute|instances?)$/i.test(b.section)
          ? b.section
          : mem ? `${mem[1]} ${mem[2].toUpperCase()} RAM` : null;
      add({
        name: bundleName,
        price: b.price,
        listPrice: null,
        billingPeriod: per ? per[1].toLowerCase().replace(/^month$/, "mo").replace(/^year$/, "yr").replace(/^hour$/, "hr") : null,
        otherPrices: [],
        badge: null,
        tagline: null,
        features: feats,
        cta: null,
        rawText: ctx.slice(0, 300),
        source: "price-block",
      });
      if (plans.length >= 20) break;
    }
  }

  // Whole tables, for cloud providers whose plans live in a grid.
  const tables = [];
  for (const table of [...document.querySelectorAll("table")].slice(0, 10)) {
    const rows = [...table.querySelectorAll("tr")].slice(0, 40)
      .map((tr) => [...tr.querySelectorAll("th,td")].map((c) => clean(c.innerText)).filter(Boolean))
      .filter((r) => r.length >= 2);
    if (rows.length >= 2) tables.push(rows);
    if (tables.length >= 6) break;
  }

  // Tables: turn rows into plans. Cloud providers list one plan per row, and
  // some tables have no name column at all; the RAM column then names the row.
  const tablePlans = [];
  {
    const NAME_H = /^(plan|instance|instance type|machine type|type|size|name|product|bundle|gpu|model|series|offering|service)$/i;
    const PRICE_H = /price|hourly|monthly|cost|rate|on-demand|per month|per hour|annual|pay as you go|\/mo\b|\bmo\b|\/hr\b|\bhr\b/i;
    const MEM_H = /memory|ram/i;
    for (const rows of tables) {
      const header = rows[0];
      const nameIdx = header.findIndex((h) => NAME_H.test(h.trim()));
      const memIdx = header.findIndex((h) => MEM_H.test(h));
      const monthlyIdx = header.findIndex((h) => /monthly|per month|annual|yearly|\/mo\b|\bmo\b/i.test(h));
      const priceIdx = monthlyIdx >= 0 ? monthlyIdx : header.findIndex((h) => PRICE_H.test(h));
      if (priceIdx < 0 || (nameIdx < 0 && memIdx < 0)) continue;
      for (const row of rows.slice(1, 26)) {
        const name = nameIdx >= 0 ? row[nameIdx] : "";
        const synthetic = !name && memIdx >= 0 ? row[memIdx] : "";
        const priceMatch = money(row[priceIdx] || "")[0];
        if ((!name && !synthetic) || !priceMatch) continue;
        const features = row
          .map((cell, i) => (i === nameIdx || i === priceIdx || !cell ? null : `${header[i] || "Spec"}: ${cell}`))
          .filter(Boolean).slice(0, 6);
        const per = /hour|hr/i.test(header[priceIdx]) ? "hr" : /month|mo\b/i.test(header[priceIdx]) ? "mo" : null;
        const label = clean(name) || `${synthetic} RAM`;
        if (tablePlans.some((p) => p.name === label && p.price === priceMatch)) continue;
        tablePlans.push({
          name: label, price: priceMatch, listPrice: null, billingPeriod: per, otherPrices: [],
          badge: null, tagline: null, features, cta: null,
          rawText: row.join(" | ").slice(0, 300), source: "table",
        });
      }
    }
  }
  // A pricing table lists the real machines. Marketing boxes ("Starting at
  // $0.09/hour") produce vague names, so prefer the table when it is richer.
  if (tablePlans.length >= 5 && tablePlans.length > plans.length) {
    plans.length = 0;
    for (const p of tablePlans) add(p);
  }

  const bodyText = clean(document.body.innerText);
  const specs = [];
  const specRules = [
    ["vCPU", /(\d+(?:\.\d+)?)\s*(?:vCPU|vCPUs|vCore|vCores|CPU cores?|cores?)\b/gi],
    ["RAM", /(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:of\s+)?(?:RAM|memory)\b/gi],
    ["Storage", /(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:of\s+)?(?:SSD|NVMe|storage|disk)\b/gi],
    ["Transfer", /(\d+(?:\.\d+)?)\s*(GB|TB)\s*(?:of\s+)?(?:bandwidth|transfer|traffic)\b/gi],
  ];
  for (const [label, re] of specRules) {
    const found = new Set();
    for (const m of bodyText.matchAll(re)) found.add(`${m[1]} ${m[2] ? m[2].toUpperCase() + " " : ""}`.trim());
    if (found.size) specs.push({ label, values: [...found].slice(0, 12) });
  }

  const offers = [...document.querySelectorAll("body *")]
    .map((e) => clean(ownText(e)))
    .filter((t) => t.length >= 4 && t.length <= 70 && /(?:save|%\s*off|off\b|discount|coupon|free domain|money-back)/i.test(t))
    .filter((t) => !/cookies|privacy|newsletter/i.test(t));

  const headings = (sel) => [...document.querySelectorAll(sel)].map((h) => clean(h.innerText)).filter(Boolean).slice(0, 40);
  const currency = bodyText.includes("₹") ? "INR" : bodyText.includes("€") ? "EUR" : bodyText.includes("£") ? "GBP" : "USD";

  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content || "",
    canonical: document.querySelector('link[rel="canonical"]')?.href || location.href,
    ogImage: document.querySelector('meta[property="og:image"]')?.content || document.querySelector('meta[name="twitter:image"]')?.content || "",
    h1: headings("h1"),
    h2: headings("h2"),
    currency,
    plans,
    priceBlocks,
    tables,
    offers: [...new Set(offers)].slice(0, 15),
    specs,
    bodySample: bodyText.slice(0, 1200),
  };
}

async function dismissCookies(page) {
  const labels = [
    /^accept all( cookies)?$/i, /^accept( cookies)?$/i, /^allow all$/i,
    /^i agree$/i, /^got it$/i, /^ok(ay)?$/i, /^continue$/i, /^agree$/i,
  ];
  for (const name of labels) {
    try {
      const btn = page.getByRole("button", { name }).first();
      if (await btn.isVisible({ timeout: 700 })) {
        await btn.click({ timeout: 1200 });
        await sleep(600);
        return true;
      }
    } catch { /* not there */ }
  }
  return false;
}

async function settle(page) {
  await page.waitForLoadState("domcontentloaded", { timeout: 15000 }).catch(() => {});
  await sleep(1800);
  await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  await dismissCookies(page);
  // Scroll through so lazy images and sticky sections render. The height is
  // read once: infinite-scroll pages grow as you scroll and would never end.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.85);
    const height = Math.min(document.body.scrollHeight, 30000);
    for (let y = 0; y < height; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  }).catch(() => {});
  await sleep(700);
}

async function snapshot(page, file, maxHeight = 12000) {
  await dismissCookies(page);
  const full = await page.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)).catch(() => 900);
  try {
    if (full <= 16000) {
      await page.screenshot({ path: file, type: "jpeg", quality: 72, fullPage: true, timeout: 60000 });
    } else {
      // Chromium cannot always stitch pages taller than its bitmap limit.
      await page.setViewportSize({ width: 1440, height: maxHeight });
      await page.screenshot({ path: file, type: "jpeg", quality: 72, timeout: 60000 });
    }
    return true;
  } catch { return false; }
}

const EXT = { "image/svg+xml": ".svg", "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif", "image/x-icon": ".ico", "image/vnd.microsoft.icon": ".ico", "image/avif": ".avif" };

async function download(request, url, dir, name, referer) {
  if (!url) return null;
  const full = abs(url, referer);
  if (!full) return null;
  try {
    const res = await request.get(full, {
      headers: { referer, accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
      timeout: 15000,
    });
    if (!res.ok()) return null;
    const type = (res.headers()["content-type"] || "").split(";")[0].trim().toLowerCase();
    if (!type.startsWith("image/")) return null;
    let ext = EXT[type] || extname(new URL(full).pathname).toLowerCase() || ".img";
    if (!/^\.[a-z0-9]{2,5}$/.test(ext)) ext = ".img";
    const file = join(dir, `${name}${ext}`);
    await writeFile(file, await res.body());
    return `media/providers/${lastDir(dir)}/${name}${ext}`;
  } catch {
    return null;
  }
}
const lastDir = (p) => p.split(/[\\/]/).pop();

async function findLogo(page) {
  return page.evaluate(() => {
    const pick = [];
    for (const img of document.querySelectorAll("img")) {
      const src = img.currentSrc || img.src;
      if (!src) continue;
      const sig = `${src} ${img.alt || ""} ${img.className || ""} ${img.id || ""}`;
      if (/logo|brand/i.test(sig) && img.naturalWidth >= 40 && img.naturalHeight >= 16) {
        pick.push({ src, w: img.naturalWidth, h: img.naturalHeight });
      }
    }
    pick.sort((a, b) => b.w - a.w);
    const icon = document.querySelector('link[rel="apple-touch-icon"]')?.href;
    const favicon = document.querySelector('link[rel~="icon"]')?.href;
    const og = document.querySelector('meta[property="og:image"]')?.content ||
      document.querySelector('meta[name="og:image"]')?.content ||
      document.querySelector('meta[name="twitter:image"]')?.content || "";
    const headerImg = document.querySelector("header img, nav img")?.currentSrc ||
      document.querySelector("header img, nav img")?.src || null;
    return { logo: pick[0]?.src || icon || favicon || headerImg || null, og, icon: icon || favicon || null };
  }).catch(() => ({ logo: null, og: null, icon: null }));
}

async function scrapeProvider(browser, provider) {
  const id = provider.id;
  const dir = join(MEDIA, id);
  await mkdir(dir, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: UA,
    locale: "en-US",
    timezoneId: "Asia/Kolkata",
    javaScriptEnabled: true,
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: {
      "accept-language": "en-US,en;q=0.9",
      "sec-ch-ua": '"Chromium";v="142", "Google Chrome";v="142", "Not?A_Brand";v="24"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"Windows"',
    },
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => undefined });
    Object.defineProperty(navigator, "languages", { get: () => ["en-US", "en"] });
    Object.defineProperty(navigator, "plugins", { get: () => [1, 2, 3, 4, 5] });
    window.chrome = window.chrome || { runtime: {} };
  });

  const record = {
    id,
    name: provider.name,
    url: provider.url,
    types: provider.types,
    regions: provider.regions,
    scrapedAt: new Date().toISOString(),
    status: "ok",
    notes: [],
    pricingUrl: PRICING[id] || provider.url,
    finalUrl: null,
    homeStatus: null,
    pricingStatus: null,
    httpStatus: null,
    currency: null,
    meta: {},
    headings: {},
    plans: [],
    priceBlocks: [],
    tables: [],
    offers: [],
    specs: [],
    media: {},
  };

  // A single bad page must not stall the whole run. Closing the page makes
  // every pending Playwright call reject, and the catch below records it.
  const watchdog = setTimeout(() => {
    record.notes.push("watchdog: provider exceeded 150s");
    record.status = "error";
    page.close().catch(() => {});
  }, 150000);

  try {
    // Home page: metadata, logo, screenshot.
    let res = await page.goto(provider.scrapeUrl, { waitUntil: "domcontentloaded", timeout: 45000 }).catch((e) => { record.notes.push(`home: ${e.message.split("\n")[0]}`); return null; });
    record.homeStatus = res?.status() ?? null;
    await settle(page);
    const homeShot = await snapshot(page, join(dir, "home.jpg"));
    if (homeShot) record.media.homeScreenshot = `media/providers/${id}/home.jpg`;

    const homeInfo = await findLogo(page);
    record.media.logo = await download(ctx.request, homeInfo.logo, dir, "logo", page.url());
    record.media.ogImage = await download(ctx.request, homeInfo.og, dir, "og", page.url());
    if (!record.media.logo) record.media.logo = record.media.ogImage;

    // Pricing page: the actual plan data.
    const pricing = record.pricingUrl;
    res = await page.goto(pricing, { waitUntil: "domcontentloaded", timeout: 45000 }).catch((e) => { record.notes.push(`pricing: ${e.message.split("\n")[0]}`); return null; });
    record.pricingStatus = res?.status() ?? null;
    record.httpStatus = record.pricingStatus;
    if (res && res.status() >= 400) {
      record.notes.push(`pricing page returned ${res.status()}; fell back to home page`);
      await page.goto(provider.scrapeUrl, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
    }
    await settle(page);
    record.finalUrl = page.url();

    const info = await page.evaluate(inPageExtract);
    record.meta = { title: info.title, description: info.description, canonical: info.canonical };
    record.headings = { h1: info.h1, h2: info.h2 };
    record.currency = info.currency;
    record.plans = info.plans;
    record.priceBlocks = info.priceBlocks;
    record.tables = info.tables;
    record.offers = info.offers;
    record.specs = info.specs;
    record.bodySample = info.bodySample;

    if (!record.media.logo) {
      record.media.logo = await download(ctx.request, info.ogImage, dir, "logo", page.url());
    }
    if (!record.media.logo) {
      // Last resort: the site's own favicon is still a usable mark.
      record.media.logo = await download(ctx.request, "/favicon.ico", dir, "logo", page.url()) ||
        await download(ctx.request, "/favicon.svg", dir, "logo", page.url());
    }
    const pricingShot = await snapshot(page, join(dir, "pricing.jpg"));
    if (pricingShot) record.media.pricingScreenshot = `media/providers/${id}/pricing.jpg`;

    // github.com/pricing sells Copilot and Enterprise, not Pages. Pages is
    // free for public repositories, so those prices are not its plans.
    if (id === "github-pages" && record.plans.length) {
      record.plans = [];
      record.notes.push("GitHub Pages is free for public repositories; github.com/pricing lists GitHub Enterprise, not Pages plans");
    }

    const badHome = record.homeStatus && record.homeStatus >= 400;
    const badPricing = record.pricingStatus && record.pricingStatus >= 400;
    if (!record.plans.length) {
      record.notes.push("no plan cards detected; pricing may be behind a quote form, a login or a canvas");
      record.status = badPricing ? "error" : "partial";
    } else if (badHome || badPricing) {
      record.status = "partial";
    }
    if (badHome) record.notes.push(`home page returned ${record.homeStatus}`);
  } catch (err) {
    record.status = "error";
    record.notes.push(err.message.split("\n")[0]);
  } finally {
    clearTimeout(watchdog);
    await ctx.close().catch(() => {});
  }
  return record;
}

await mkdir(DATA, { recursive: true });
const browser = await chromium.launch({
  args: ["--disable-blink-features=AutomationControlled", "--disable-dev-shm-usage"],
});

const started = Date.now();
for (const [i, provider] of providers.entries()) {
  const t0 = Date.now();
  const rec = await scrapeProvider(browser, provider);
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  console.log(
    `[${i + 1}/${providers.length}] ${rec.name.padEnd(24)} ${rec.status.padEnd(5)} ` +
    `plans=${String(rec.plans.length).padStart(2)} media=${Object.keys(rec.media).length} ${secs}s`
  );
  await writeFile(join(DATA, `${rec.id}.json`), JSON.stringify(rec, null, 2));
}
await browser.close();

// A subset run must not shrink the index: read every record that exists.
const records = [];
for (const p of allProviders) {
  try { records.push(JSON.parse(await readFile(join(DATA, `${p.id}.json`), "utf8"))); } catch {}
}
records.sort((a, b) => allProviders.findIndex((p) => p.id === a.id) - allProviders.findIndex((p) => p.id === b.id));

const summary = {
  generatedAt: new Date().toISOString(),
  durationSeconds: Math.round((Date.now() - started) / 1000),
  providers: records.map((r) => ({
    id: r.id,
    name: r.name,
    status: r.status,
    pricingUrl: r.pricingUrl,
    plans: r.plans.length,
    offers: r.offers.length,
    logo: r.media.logo || null,
    screenshots: [r.media.homeScreenshot, r.media.pricingScreenshot].filter(Boolean),
    notes: r.notes,
  })),
};
await writeFile(join(DATA, "index.json"), JSON.stringify(summary, null, 2));

const ok = records.filter((r) => r.status !== "error").length;
const withPlans = records.filter((r) => r.plans.length).length;
const totalPlans = records.reduce((n, r) => n + r.plans.length, 0);
const totalBlocks = records.reduce((n, r) => n + r.priceBlocks.length, 0);
const lines = [
  "# Provider scrape report",
  "",
  `Generated ${new Date().toISOString()} in ${summary.durationSeconds}s.`,
  "",
  `- Providers: **${records.length}**`,
  `- Reached: **${ok}**`,
  `- With detected plans: **${withPlans}**`,
  `- Plan cards: **${totalPlans}**`,
  `- Price blocks (safety net): **${totalBlocks}**`,
  "",
  "| Provider | Status | Plans | Prices | Media | Notes |",
  "| --- | --- | --- | --- | --- | --- |",
  ...records.map((r) => `| ${r.name} | ${r.status} | ${r.plans.length} | ${r.priceBlocks.length} | ${Object.keys(r.media).length} | ${r.notes.join("; ").replace(/\|/g, "/") || ""} |`),
  "",
  "Prices are captured from public pricing pages and change often. Check the linked page before publishing a figure.",
];
await writeFile(join(DATA, "REPORT.md"), lines.join("\n"));

console.log(`\nDone: ${records.length} providers, ${withPlans} with plans, ${totalPlans} plan cards, ${summary.durationSeconds}s`);
console.log(`Data: data/providers/  Media: media/providers/`);
