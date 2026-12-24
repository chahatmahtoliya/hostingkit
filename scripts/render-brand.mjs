// Builds every logo and icon file from the one mark drawn below. Run it again after changing the mark, the name or a colour.
//   node scripts/render-brand.mjs
// The name is drawn as outlines, so the files look right without the font. The font comes from Next's own cache: run the dev server once first.
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const NAME = "HostingKit", PLUM = "#6a1b52", INK = "#26152c", GOLD = "#ffc83d", WHITE = "#ffffff";

// Two stops on the route: where you start, and a site that checks out. Same drawing as components/Logo.tsx, 40 by 24.
const mark = (line, stop, tick) => `<path d="M11 12h9" stroke="${line}" stroke-width="3"/><circle cx="6" cy="12" r="4" fill="none" stroke="${line}" stroke-width="3"/><circle cx="28" cy="12" r="11" fill="${stop}"/><path d="M23 12.4l3.6 3.6 6.4-7.4" fill="none" stroke="${tick}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;

const require = createRequire(import.meta.url);
const { default: openFont } = require("next/dist/compiled/@next/font/dist/fontkit");
const media = `${root}.next/dev/static/media/`;
const font = (existsSync(media) ? readdirSync(media) : []).filter((f) => f.endsWith(".woff2")).map((f) => { try { return openFont(readFileSync(media + f)); } catch { return null; } })
  .find((f) => f && /Anek/.test(f.familyName) && [...NAME].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0))));
if (!font) throw new Error("Anek Latin was not found in .next/dev/static/media. Start the dev server, open the home page, then try again.");
// The reader only gives the medium weight, so a thin line in the same colour brings it to the weight of the logo on the site.
const words = (text, px, fill) => {
  const run = font.layout(text), k = px / font.unitsPerEm, extra = .008 * px; let x = 0;
  const d = run.glyphs.map((g, i) => { const s = g.path.scale(k, -k).translate(x, 0).toSVG(); x += run.positions[i].xAdvance * k + extra; return s; }).join("");
  return { width: x, path: `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="${(px * .026).toFixed(2)}"/>` };
};
const wide = Math.ceil(51 + words(NAME, 22, INK).width);
const svg = (box, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${extra}>${body}</svg>`;
const logo = (line, stop, tick) => svg(`0 0 ${wide} 24`, `<title>${NAME}</title>${mark(line, stop, tick)}<g transform="translate(50 19)">${words(NAME, 22, line).path}</g>`);
// App icon: the mark on plum. inset leaves room for launchers that crop to a circle.
const icon = (radius, inset) => { const k = (64 - inset * 2) / 40; return svg("0 0 64 64", `<rect width="64" height="64" rx="${radius}" fill="${PLUM}"/><g transform="translate(${inset} ${32 - 12 * k}) scale(${k})">${mark(WHITE, GOLD, INK)}</g>`); };
// Browser tab: only the second stop, because the whole mark cannot be read at 16 pixels.
const tab = svg("0 0 64 64", `<rect width="64" height="64" rx="14" fill="${PLUM}"/><circle cx="32" cy="32" r="23" fill="${GOLD}"/><path d="M21.500 33l7.500 7.500 13.500-15.500" fill="none" stroke="${INK}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/>`);

const brand = `${root}public/brand/`; mkdirSync(brand, { recursive: true });
const light = logo(INK, PLUM, WHITE), dark = logo(WHITE, GOLD, INK);
writeFileSync(`${brand}logo.svg`, light); writeFileSync(`${brand}logo-on-dark.svg`, dark);
writeFileSync(`${brand}mark.svg`, svg("0 0 40 24", mark(INK, PLUM, WHITE))); writeFileSync(`${brand}mark-on-dark.svg`, svg("0 0 40 24", mark(WHITE, GOLD, INK)));
writeFileSync(`${brand}icon.svg`, icon(14, 7)); writeFileSync(`${root}app/icon.svg`, tab);

const browser = await chromium.launch();
const png = async (html, width, height) => { const p = await browser.newPage({ viewport: { width, height } }); await p.setContent(`<style>*{margin:0}body{background:transparent}svg,img{display:block}</style>${html}`, { waitUntil: "load" }); const b = await p.screenshot({ omitBackground: true }); await p.close(); return b; };
const draw = (s, w, h = w) => png(s.replace("<svg ", `<svg width="${w}" height="${h}" `), w, h);
try {
  const tall = Math.round((1200 * 24) / wide);
  const [l, d, i192, i512, mask, apple, ...small] = await Promise.all([draw(light, 1200, tall), draw(dark, 1200, tall), draw(icon(14, 7), 192), draw(icon(14, 7), 512), draw(icon(0, 13), 512), draw(icon(0, 9), 180), ...[16, 32, 48].map((n) => draw(tab, n))]);
  writeFileSync(`${brand}logo.png`, l); writeFileSync(`${brand}logo-on-dark.png`, d); writeFileSync(`${brand}icon-192.png`, i192); writeFileSync(`${brand}icon-512.png`, i512); writeFileSync(`${brand}icon-maskable-512.png`, mask); writeFileSync(`${root}app/apple-icon.png`, apple);
  // favicon.ico: a short index followed by the three PNGs
  const head = Buffer.alloc(6 + 16 * small.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(small.length, 4); let off = head.length;
  small.forEach((b, i) => { const n = [16, 32, 48][i], o = 6 + i * 16; head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(off, o + 12); off += b.length; });
  writeFileSync(`${root}app/favicon.ico`, Buffer.concat([head, ...small]));
  // the picture shown when a link is shared
  const house = readFileSync(`${brand}house.svg`, "utf8").replace("<svg ", '<svg style="position:absolute;right:40px;bottom:0" width="560" height="355" ').replace(/<style>.*?<\/style>/s, "<style>.puff{display:none}</style>");
  const share = `<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:#38163a"><div style="position:absolute;inset:auto 0 0;height:300px;background:#4a1c44;clip-path:ellipse(75% 100% at 62% 100%)"></div>${house}<svg style="position:absolute;inset:0" width="1200" height="630"><g transform="translate(72 72) scale(2.2)">${dark.replace(/^<svg[^>]*>|<\/svg>$|<title>.*?<\/title>/g, "")}</g><g transform="translate(72 250)">${words("Check your website", 60, WHITE).path}</g><g transform="translate(72 322)">${words("before your visitors do.", 60, WHITE).path}</g></svg></div>`;
  writeFileSync(`${root}app/opengraph-image.png`, await png(share, 1200, 630));
  writeFileSync(`${root}app/opengraph-image.alt.txt`, `${NAME}: check your website before your visitors do.`);
  if (process.argv[2]) writeFileSync(process.argv[2], await png(`<div style="padding:24px;display:flex;gap:24px;align-items:center;flex-wrap:wrap;background:#fff">${light.replace("<svg ", '<svg width="300" ')}<div style="background:${INK};padding:16px">${dark.replace("<svg ", '<svg width="300" ')}</div>${[[icon(14, 7), 128], [icon(0, 13), 128], [tab, 48], [tab, 32], [tab, 16]].map(([s, n]) => s.replace("<svg ", `<svg width="${n}" `)).join("")}</div>`, 1000, 300));
} finally { await browser.close(); }
console.log("Brand files written to public/brand and app.");
