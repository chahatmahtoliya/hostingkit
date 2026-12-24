// Turns data/providers/*.json into two readable pages:
//   data/providers/PLANS.md  - every plan, price, offer and screenshot
//   data/providers/PLANS.html - the same, as a self-contained contact sheet
//
// Run after `npm run scrape`: npm run plans

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DATA = join(ROOT, "data", "providers");

const index = JSON.parse(await readFile(join(DATA, "index.json"), "utf8"));
const records = [];
for (const row of index.providers) {
  records.push(JSON.parse(await readFile(join(DATA, `${row.id}.json`), "utf8")));
}
records.sort((a, b) => b.plans.length - a.plans.length || a.name.localeCompare(b.name));

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const one = (s, n = 90) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const priceOf = (p) => `${p.price || ""}${p.billingPeriod ? `/${p.billingPeriod}` : ""}`;
const fromPrice = (r) => {
  const priced = r.plans.filter((p) => p.price && /[0-9]/.test(p.price));
  if (!priced.length) return "—";
  const num = (p) => Number(String(p.price).replace(/[^\d.]/g, "")) || Infinity;
  return priceOf(priced.sort((a, b) => num(a) - num(b))[0]);
};
const mediaLink = (path) => (path ? `../../public/${path.replace(/^\/?/, "")}` : null);
const captured = (iso) => new Date(iso).toISOString().slice(0, 10);

const lines = [
  "# Hosting plans, prices and offers",
  "",
  `Captured ${captured(index.generatedAt)} from the providers' public pricing pages.`,
  "",
  "> This is a snapshot, not a live price feed. Prices change by region and by billing term, and many are introductory. Check the linked page and the screenshot before quoting a figure.",
  "",
  "| Provider | Plans found | From | Captured |",
  "| --- | --- | --- | --- |",
  ...records.map((r) => `| ${r.name} | ${r.plans.length || "—"} | ${fromPrice(r)} | ${captured(r.scrapedAt)} |`),
  "",
  "---",
];

for (const r of records) {
  lines.push("", `## ${r.name}`, "");
  const bits = [`Status: **${r.status}**`, `Pricing page: ${r.pricingUrl}`, `Captured: ${captured(r.scrapedAt)}`];
  lines.push(bits.join(" · "), "");
  const shots = [
    r.media.homeScreenshot && `[Home screenshot](${mediaLink(r.media.homeScreenshot)})`,
    r.media.pricingScreenshot && `[Pricing screenshot](${mediaLink(r.media.pricingScreenshot)})`,
    r.media.logo && `[Logo](${mediaLink(r.media.logo)})`,
  ].filter(Boolean);
  if (shots.length) lines.push(shots.join(" · "), "");
  if (r.notes.length) lines.push(`Notes: ${r.notes.join("; ")}`, "");

  if (r.plans.length) {
    lines.push("| Plan | Price | Was | Features |", "| --- | --- | --- | --- |");
    for (const p of r.plans) {
      const feats = (p.features || []).slice(0, 4).map((f) => one(f, 60)).join("; ");
      lines.push(`| ${one(p.name || "—", 40)} | ${esc(priceOf(p))} | ${esc(p.listPrice || "")} | ${esc(feats)} |`);
    }
  } else if (r.priceBlocks.length) {
    lines.push("No clean plan cards; the price lines found on the page:", "", "| Price | Context |", "| --- | --- |");
    for (const b of r.priceBlocks.slice(0, 12)) {
      lines.push(`| ${esc(b.price)} | ${esc(one(b.context, 120))} |`);
    }
  } else {
    lines.push("No plan prices were detected on this page.");
  }
  if (r.offers.length) {
    lines.push("", "**Offers and guarantees:**", ...r.offers.slice(0, 8).map((o) => `- ${one(o, 140)}`));
  }
}

await writeFile(join(DATA, "PLANS.md"), `${lines.join("\n")}\n`);

// Contact sheet: one card per provider, screenshots lazy-loaded.
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hosting plans and offers</title>
<style>
  :root { color-scheme: light dark; --bg:#0d0f12; --card:#16191f; --line:#2a2f38; --ink:#e8eaed; --mut:#9aa3b0; --accent:#8be4b6; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  header { padding:40px 24px 16px; max-width:1200px; margin:0 auto; }
  h1 { margin:0 0 8px; font-size:clamp(26px,4vw,42px); letter-spacing:-.02em; }
  .sub { color:var(--mut); max-width:70ch; }
  main { max-width:1200px; margin:0 auto; padding:16px 24px 64px; display:grid; gap:20px; }
  article { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:20px; }
  .head { display:flex; gap:12px; align-items:baseline; flex-wrap:wrap; }
  h2 { margin:0; font-size:22px; }
  .pill { font-size:12px; padding:2px 8px; border-radius:999px; border:1px solid var(--line); color:var(--mut); }
  .pill.ok { color:var(--accent); border-color:color-mix(in srgb, var(--accent) 40%, transparent); }
  .pill.error { color:#ff9c9c; }
  .shots { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:10px; margin:14px 0; }
  .shots a { display:block; border:1px solid var(--line); border-radius:10px; overflow:hidden; background:#0a0c0f; }
  .shots img { display:block; width:100%; height:190px; object-fit:cover; object-position:top; }
  .logo { background:#fff; object-fit:contain !important; padding:22px; height:110px !important; }
  table { width:100%; border-collapse:collapse; margin-top:12px; font-size:14px; }
  th,td { text-align:left; padding:8px 10px; border-top:1px solid var(--line); vertical-align:top; }
  th { color:var(--mut); font-weight:600; font-size:12px; text-transform:uppercase; letter-spacing:.06em; }
  td:first-child { font-weight:600; }
  .offers { margin:12px 0 0; padding-left:20px; color:var(--mut); }
  .note { color:#ffcf8b; font-size:13px; margin:8px 0 0; }
  a { color:var(--accent); }
</style></head><body>
<header>
  <h1>Hosting plans and offers</h1>
  <p class="sub">Captured ${captured(index.generatedAt)} from public pricing pages. A snapshot, not a live feed: prices vary by region and billing term. Verify on the provider's page before quoting.</p>
</header>
<main>
${records.map((r) => `<article>
  <div class="head"><h2>${esc(r.name)}</h2><span class="pill ${esc(r.status)}">${esc(r.status)}</span><span class="pill">${r.plans.length} plans</span></div>
  <div class="shots">
    ${r.media.homeScreenshot ? `<a href="${mediaLink(r.media.homeScreenshot)}" target="_blank"><img loading="lazy" src="${mediaLink(r.media.homeScreenshot)}" alt="${esc(r.name)} home page"></a>` : ""}
    ${r.media.pricingScreenshot ? `<a href="${mediaLink(r.media.pricingScreenshot)}" target="_blank"><img loading="lazy" src="${mediaLink(r.media.pricingScreenshot)}" alt="${esc(r.name)} pricing page"></a>` : ""}
    ${r.media.logo ? `<a href="${mediaLink(r.media.logo)}" target="_blank"><img loading="lazy" class="logo" src="${mediaLink(r.media.logo)}" alt="${esc(r.name)} logo"></a>` : ""}
  </div>
  ${r.plans.length ? `<table><thead><tr><th>Plan</th><th>Price</th><th>Was</th><th>Features</th></tr></thead><tbody>
  ${r.plans.map((p) => `<tr><td>${esc(one(p.name || "—", 40))}</td><td>${esc(priceOf(p))}</td><td>${esc(p.listPrice || "")}</td><td>${esc(one((p.features || []).slice(0, 4).join("; "), 110))}</td></tr>`).join("")}
  </tbody></table>` : `<p class="note">No clean plan cards detected. ${r.priceBlocks.length} price lines were captured in the JSON.</p>`}
  ${r.offers.length ? `<ul class="offers">${r.offers.slice(0, 6).map((o) => `<li>${esc(one(o, 140))}</li>`).join("")}</ul>` : ""}
</article>`).join("\n")}
</main></body></html>
`;
await writeFile(join(DATA, "PLANS.html"), html);

console.log(`Wrote data/providers/PLANS.md and PLANS.html (${records.length} providers)`);
