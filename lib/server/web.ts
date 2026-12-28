// Tools that fetch a web page and read it.
import { UserError, result, rows, table, checks, list, pre, links, worst, ms, bytes, type CheckInput, type Result, type Section } from "../result";
import { get, query, cleanUrl, resolvePublic, apiJson, inBatches, type Page } from "./net";
import type { Handlers, Env } from "./types";

/* ---------- small HTML reader ---------- */
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" })[e as string]!).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff)));
const attrs = (tag: string) => {
  const out: Record<string, string> = {};
  for (const m of tag.replace(/^<[a-z0-9-]+/i, "").matchAll(/([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  return out;
};
/** Attributes of every <name> tag, ignoring comments and script or style bodies. */
export function tags(html: string, name: string) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, "").replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, "$1");
  return [...clean.matchAll(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^'">])*>`, "gi"))].map((m) => attrs(m[0]));
}
const titleOf = (html: string) => decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").replace(/\s+/g, " ").trim();
const meta = (html: string, key: string) => tags(html, "meta").find((m) => (m.name || m.property || "").toLowerCase() === key)?.content?.trim();
export const rel = (html: string, value: string) => tags(html, "link").filter((l) => (l.rel || "").toLowerCase().split(/\s+/).includes(value));
export const abs = (href: string, base: string) => { try { return new URL(href, base).href; } catch { return ""; } };

async function page(url: unknown, maxBytes?: number): Promise<Page> {
  const r = await get(url, { maxBytes });
  if (r.status >= 400) throw new UserError(`The page answered with error ${r.status}, so it couldn't be checked.${r.status === 403 ? " The site may block automated visits." : ""}`);
  return r;
}

const STATUS: Record<number, string> = { 200: "The page loaded normally.", 201: "Something was created.", 204: "Success with nothing to show.", 301: "Moved permanently.", 302: "Moved temporarily.", 304: "Not changed since last visit.", 307: "Temporary redirect.", 308: "Permanent redirect.", 400: "The request was malformed.", 401: "A sign-in is required.", 403: "Access is refused.", 404: "The page was not found.", 405: "That kind of request isn't allowed.", 410: "The page was removed for good.", 429: "Too many requests.", 500: "The server hit an error.", 502: "A server in between got a bad reply.", 503: "The service is unavailable.", 504: "A server in between timed out." };
const statusKind = (s: number) => (s < 300 ? "good" : s < 400 ? "info" : s < 500 ? "warn" : "bad") as Result["status"];
const headerRows = (h: Headers) => [...h].filter(([k]) => k !== "set-cookie");

/* ---------- robots and indexing ---------- */
const origin = (u: string) => new URL(u).origin;
export async function robotsTxt(u: string) {
  const r = await get(`${origin(u)}/robots.txt`, { maxBytes: 300_000 });
  return r.status === 200 && !/<html/i.test(r.text.slice(0, 500)) ? r.text : null;
}
/** Whether the rules for all robots block this path. The longest matching rule wins. */
export function robotsBlocks(txt: string, path: string, agent = "*") {
  let agents: string[] = [], inRules = false;
  const rules: [boolean, string][] = [];
  for (const line of txt.split(/\r?\n/)) {
    const m = line.replace(/#.*/, "").match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === "user-agent") { if (inRules) { agents = []; inRules = false; } agents.push(m[2].toLowerCase()); }
    else if (key === "allow" || key === "disallow") { inRules = true; if (agents.includes(agent) && m[2]) rules.push([key === "allow", m[2]]); }
  }
  const matches = ([, p]: [boolean, string]) => new RegExp(`^${p.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\$$/, "$")}`).test(path);
  const best = rules.filter(matches).sort((a, b) => b[1].length - a[1].length || Number(b[0]) - Number(a[0]))[0];
  return Boolean(best && !best[0]);
}
const noindexOf = (r: Page) => {
  const inMeta = tags(r.text, "meta").filter((m) => /^(robots|googlebot)$/i.test(m.name || "") && /noindex|\bnone\b/i.test(m.content || "")).map((m) => `<meta name="${m.name}" content="${m.content}">`);
  const header = r.headers.get("x-robots-tag");
  if (header && /noindex|\bnone\b/i.test(header)) inMeta.push(`X-Robots-Tag: ${header}`);
  return inMeta;
};

/* ---------- technology clues ---------- */
const TECH: [string, string, RegExp][] = [
  ["Content system", "WordPress", /wp-content\/|wp-includes\//], ["Content system", "Drupal", /drupal-settings-json|sites\/default\/files/], ["Content system", "Joomla", /content="Joomla/i], ["Content system", "Ghost", /content="Ghost /i],
  ["Online store", "Shopify", /cdn\.shopify\.com|x-shopify/i], ["Online store", "WooCommerce", /wp-content\/plugins\/woocommerce|class="[^"]*\bwoocommerce-page\b/i], ["Online store", "Magento", /Magento_|mage\/cookies/],
  ["Site builder", "Wix", /static\.wixstatic\.com|x-wix-/i], ["Site builder", "Squarespace", /squarespace\.com|static1\.squarespace/i], ["Site builder", "Webflow", /data-wf-page|assets\.website-files\.com/],
  ["Framework", "Next.js", /\/_next\/static|__NEXT_DATA__|x-nextjs/i], ["Framework", "Nuxt", /\/_nuxt\/|__NUXT__/], ["Framework", "Angular", /ng-version=/], ["Framework", "React", /data-reactroot|react(-dom)?(\.production)?\.min\.js/], ["Framework", "Vue", /data-v-[0-9a-f]{8}|vue(\.runtime)?(\.global)?(\.prod)?(\.min)?\.js/], ["Framework", "Astro", /astro-island|content="Astro/], ["Framework", "Gatsby", /___gatsby/],
  ["Library", "jQuery", /jquery[.-][\d.]*(min\.)?js|\/jquery\.js/i], ["Library", "Bootstrap", /bootstrap(\.bundle)?(\.min)?\.(css|js)/i], ["Library", "Tailwind CSS", /cdn\.tailwindcss\.com|--tw-ring/],
  ["Analytics", "Google Analytics / Tag Manager", /googletagmanager\.com|google-analytics\.com/], ["Analytics", "Meta Pixel", /connect\.facebook\.net\/[^"']*\/fbevents/], ["Analytics", "Hotjar", /static\.hotjar\.com/],
];
const CDN: [string, RegExp][] = [
  ["Cloudflare", /(^|\n)(cf-ray|cf-cache-status):|server: cloudflare|cdn\.cloudflare\.net/i], ["Amazon CloudFront", /x-amz-cf-|cloudfront\.net/i], ["Fastly", /x-fastly|x-served-by: cache-|fastly/i], ["Akamai", /akamai|edgekey\.net|edgesuite\.net/i],
  ["Vercel", /x-vercel-|server: vercel|vercel-dns/i], ["Netlify", /x-nf-request-id|server: netlify|netlify/i], ["Bunny", /server: bunnycdn|b-cdn\.net/i], ["Azure Front Door", /x-azure-ref|azureedge\.net|azurefd\.net/i], ["Google", /via: 1\.1 google|server: gws/i], ["GitHub Pages", /github\.io/i], ["KeyCDN", /keycdn|kxcdn\.com/i], ["Sucuri", /x-sucuri/i],
];
const headerText = (h: Headers) => [...h].map(([k, v]) => `${k}: ${v}`).join("\n");

/* ---------- real browser (Cloudflare Browser Rendering) ---------- */
async function screenshot(env: Env, url: string, mobile: boolean) {
  if (!env.BROWSER) throw new UserError("Screenshots need Cloudflare Browser Rendering, which isn't connected here. It works after deploying, or with “npm run preview”.");
  const { default: puppeteer } = await import("@cloudflare/puppeteer");
  const browser = await puppeteer.launch(env.BROWSER as never).catch((e) => {
    console.error("browser", e);
    throw new UserError("The screenshot browser isn't available right now. It may be busy, over its daily limit, or not enabled on this deployment.");
  });
  try {
    const tab = await browser.newPage();
    await tab.setViewport(mobile ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1280, height: 800 });
    // Pages may ask for further addresses: allow only public web ones.
    await tab.setRequestInterception(true);
    tab.on("request", async (req) => {
      try {
        const u = req.url();
        if (!u.startsWith("data:") && !u.startsWith("blob:")) await resolvePublic(cleanUrl(u).hostname);
        await req.continue();
      } catch { await req.abort().catch(() => {}); }
    });
    await tab.goto(url, { waitUntil: "load", timeout: 20000 });
    const shot = (await tab.screenshot({ type: "jpeg", quality: 70 })) as Uint8Array;
    return `data:image/jpeg;base64,${Buffer.from(shot).toString("base64")}`;
  } finally {
    await browser.close();
  }
}

/* ---------- W3C validators ---------- */
const needText = (text: unknown) => {
  const s = String(text || "");
  if (!s.trim()) throw new UserError("Paste some code to check.");
  if (s.length > 40_000) throw new UserError("That's too long. Check up to 40,000 characters at a time.");
  return s;
};

export const webTools: Handlers = {
  "server-headers": async ({ url }) => {
    const r = await get(url, { maxBytes: 0 });
    return result("info", `${r.url} answered with status ${r.status}.`, table(["Header", "Value"], headerRows(r.headers)));
  },
  "status-code": async ({ url }) => {
    const r = await get(url, { maxBytes: 0, redirects: 0 });
    return result(statusKind(r.status), `${r.status} ${r.statusText}. ${STATUS[r.status] || ""}`.trim(), rows([["Address", r.url], ["Redirects to", r.headers.get("location")]]));
  },
  redirects: async ({ url }) => {
    const r = await get(url, { maxBytes: 0, redirects: 10 });
    const hops = r.chain.length - 1;
    return result(r.status >= 400 ? "bad" : hops > 1 ? "warn" : "good", hops ? `${hops} redirect${hops > 1 ? "s" : ""}, ending with status ${r.status}.` : `No redirect. Status ${r.status}.`, table(["Step", "Status", "Address"], r.chain.map((c, i) => [i + 1, c.status, c.url])));
  },
  "response-time": async ({ url }) => {
    const runs: Page[] = [];
    for (let i = 0; i < 3; i++) runs.push(await get(url, { maxBytes: 200_000 }));
    const avg = (k: "firstByte" | "total") => runs.reduce((a, r) => a + r[k], 0) / runs.length;
    const first = avg("firstByte");
    return result(first < 600 ? "good" : first < 1500 ? "warn" : "bad", `The server started answering in about ${ms(first)}.`, rows([["Average to first byte", ms(first)], ["Average to finish (up to 200 KB)", ms(avg("total"))], ["Measurements", runs.map((r) => ms(r.firstByte)).join(", ")], ["Status", runs[0].status]]));
  },
  "mixed-content": async ({ url }) => {
    const r = await page(url);
    if (!r.url.startsWith("https:")) return result("bad", "This page isn't served over HTTPS at all.", rows([["Final address", r.url]]));
    const found = new Set<string>();
    for (const [name, key] of [["img", "src"], ["script", "src"], ["iframe", "src"], ["video", "src"], ["audio", "src"], ["source", "src"], ["embed", "src"], ["object", "data"], ["form", "action"]]) for (const t of tags(r.text, name)) if (/^http:\/\//i.test(t[key] || "")) found.add(`<${name}> ${t[key]}`);
    for (const l of tags(r.text, "link")) if (/stylesheet|icon|preload|manifest/i.test(l.rel || "") && /^http:\/\//i.test(l.href || "")) found.add(`<link> ${l.href}`);
    for (const m of r.text.matchAll(/url\(\s*["']?(http:\/\/[^"')\s]+)/gi)) found.add(`CSS ${m[1]}`);
    return result(found.size ? "bad" : "good", found.size ? `${found.size} insecure item${found.size > 1 ? "s" : ""} found.` : "No insecure items found in the page's HTML. Files added later by scripts aren't seen.", list([...found].slice(0, 100), "Insecure items"));
  },
  "security-headers": async ({ url }) => {
    const r = await get(url, { maxBytes: 0 });
    const h = (k: string) => r.headers.get(k);
    const csp = h("content-security-policy");
    const want: [string, string, boolean][] = [
      ["strict-transport-security", "Forces HTTPS on return visits", Boolean(h("strict-transport-security"))],
      ["content-security-policy", "Limits where scripts and files may load from", Boolean(csp)],
      ["x-content-type-options", "Stops file type guessing (should be nosniff)", /nosniff/i.test(h("x-content-type-options") || "")],
      ["x-frame-options", "Stops other sites framing yours", Boolean(h("x-frame-options")) || /frame-ancestors/i.test(csp || "")],
      ["referrer-policy", "Controls what address is shared with other sites", Boolean(h("referrer-policy"))],
      ["permissions-policy", "Limits camera, location and other features", Boolean(h("permissions-policy"))],
    ];
    const have = want.filter((w) => w[2]).length;
    return result(have >= 5 ? "good" : "warn", `${have} of ${want.length} protections are set.`, checks(want.map(([k, why, ok]) => [ok ? true : "warn", ok ? k : `${k} is missing`, ok ? h(k) || "Covered by content-security-policy" : why])), rows([["Page checked", r.url]]));
  },
  "safe-browsing": async ({ url }, env) => {
    const u = cleanUrl(url).href;
    const report = links([["Open Google's public report for this site", `https://transparencyreport.google.com/safe-browsing/search?url=${encodeURIComponent(u)}`]]);
    if (!env.SAFE_BROWSING_API_KEY) return result("info", "Automatic checking isn't set up on this site yet. Use Google's own report below.", report);
    const j = await apiJson<{ matches?: { threatType: string }[] }>(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${env.SAFE_BROWSING_API_KEY}`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ client: { clientId: "hostingkit", clientVersion: "1" }, threatInfo: { threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"], platformTypes: ["ANY_PLATFORM"], threatEntryTypes: ["URL"], threatEntries: [{ url: u }] } }),
    });
    return j.matches?.length ? result("bad", "Google lists this address as dangerous. Don't visit it.", list(j.matches.map((m) => m.threatType.replace(/_/g, " ").toLowerCase()), "Threats"), report) : result("good", "Not on Google's list of dangerous sites right now. That isn't a guarantee of safety.", report);
  },
  cookies: async ({ url }) => {
    const r = await page(url, 0);
    const found = r.cookies.map((c) => {
      const [pair, ...opts] = c.split(";");
      const has = (k: string) => opts.some((o) => o.trim().toLowerCase().startsWith(k));
      const get = (k: string) => opts.find((o) => o.trim().toLowerCase().startsWith(`${k}=`))?.split("=")[1];
      return [pair.split("=")[0].trim(), has("secure") ? "Yes" : "No", has("httponly") ? "Yes" : "No", get("samesite") || "Not set", get("max-age") || get("expires") ? "Stays" : "Until browser closes"];
    });
    return result(found.length ? "info" : "good", found.length ? `The server sets ${found.length} cookie${found.length > 1 ? "s" : ""} on first visit.` : "The server sets no cookies on first visit.", table(["Name", "Secure", "HttpOnly", "SameSite", "Lifetime"], found), rows([["Note", "Cookies created later by scripts, such as analytics, aren't seen by this check."]]));
  },

  "meta-tags": async ({ url }) => {
    const r = await page(url);
    const title = titleOf(r.text), desc = meta(r.text, "description") || "";
    const items: CheckInput[] = [
      !title ? [false, "No title"] : title.length > 60 ? ["warn", `Title is ${title.length} characters`, "It may be cut off in search results."] : [true, `Title is ${title.length} characters`],
      !desc ? [false, "No description"] : desc.length > 160 ? ["warn", `Description is ${desc.length} characters`, "It may be cut off."] : [true, `Description is ${desc.length} characters`],
      meta(r.text, "viewport") ? [true, "Mobile viewport is set"] : [false, "No mobile viewport"],
    ];
    return result(worst(items), "Meta tags read.", checks(items), rows([["Title", title], ["Description", desc], ["Viewport", meta(r.text, "viewport")], ["Robots", meta(r.text, "robots")], ["Canonical", rel(r.text, "canonical")[0]?.href], ["Language", tags(r.text, "html")[0]?.lang]]));
  },
  robots: async ({ url }) => {
    const u = cleanUrl(url).href;
    const txt = await robotsTxt(u);
    if (txt === null) return result("warn", "No robots.txt file was found. Search engines may visit every page.", rows([["Looked at", `${origin(u)}/robots.txt`]]));
    const blocked = robotsBlocks(txt, "/");
    const maps = [...txt.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
    return result(blocked ? "bad" : "good", blocked ? "The file blocks all robots from the home page." : "robots.txt found, and the home page is open to robots.", list(maps, "Sitemaps listed"), pre(txt.slice(0, 5000), "File contents"));
  },
  sitemap: async ({ url }) => {
    const u = cleanUrl(url);
    let candidates = [u.href];
    if (!/\.xml(\.gz)?$/i.test(u.pathname)) {
      const txt = await robotsTxt(u.href).catch(() => null);
      candidates = [...[...(txt || "").matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]), `${u.origin}/sitemap.xml`, `${u.origin}/sitemap_index.xml`].slice(0, 5);
    }
    for (const c of candidates) {
      const r = await get(c).catch(() => null);
      if (!r || r.status !== 200 || !/<(urlset|sitemapindex)[\s>]/i.test(r.text)) continue;
      const locs = [...r.text.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([\s\S]*?)\s*(?:\]\]>)?\s*<\/loc>/gi)].map((m) => decode(m[1]));
      const index = /<sitemapindex[\s>]/i.test(r.text);
      return result(locs.length ? "good" : "warn", `${index ? "Sitemap index" : "Sitemap"} found with ${r.truncated ? "at least " : ""}${locs.length} ${index ? "sitemaps" : "pages"}.`, rows([["Address", r.url]]), list(locs.slice(0, 100), locs.length > 100 ? "First 100 entries" : "Entries"));
    }
    return result("warn", "No readable XML sitemap was found. Compressed (.gz) sitemaps aren't read.", list(candidates, "Addresses tried"));
  },
  canonical: async ({ url }) => {
    const r = await page(url);
    const found = rel(r.text, "canonical").map((l) => abs(l.href || "", r.url));
    if (!found.length) return result("warn", "This page has no canonical tag.", rows([["Page", r.url]]));
    if (found.length > 1) return result("bad", "More than one canonical tag. Search engines may ignore them.", list(found));
    const same = found[0].replace(/\/$/, "") === r.url.replace(/\/$/, "");
    return result(same ? "good" : "info", same ? "The page names itself as the original." : "The page names a different address as the original.", rows([["Page", r.url], ["Canonical", found[0]]]));
  },
  "broken-links": async ({ url }) => {
    const r = await page(url);
    const all = [...new Set(tags(r.text, "a").map((a) => abs(a.href || "", r.url).split("#")[0]).filter((h) => /^https?:/.test(h)))];
    const some = all.slice(0, 20);
    const checked = await inBatches(some, 5, async (link): Promise<[string, number | null, string]> => {
      try {
        let res = await get(link, { method: "HEAD", maxBytes: 0, timeout: 7000, redirects: 3 });
        if ([400, 403, 405, 501].includes(res.status)) res = await get(link, { maxBytes: 1000, timeout: 7000, redirects: 3 });
        const s = res.status;
        return [link, s, s === 404 || s === 410 || s >= 500 ? "Broken" : [401, 403, 429, 999].includes(s) ? "Blocked, check by hand" : s >= 400 ? "Check by hand" : "Works"];
      } catch (e) { return [link, null, (e as Error).message]; }
    });
    const broken = checked.filter((c) => c[2] === "Broken" || c[1] === null);
    return result(broken.length ? "bad" : "good", all.length ? `${broken.length} broken of ${some.length} links tested${all.length > some.length ? ` (the page has ${all.length})` : ""}.` : "No links found in the page's HTML.", table(["Link", "Status", "Result"], checked.sort((a, b) => Number(a[2] === "Works") - Number(b[2] === "Works")).map(([l, s, v]) => [l, s ?? "-", v])));
  },
  "mobile-friendly": async ({ url }) => {
    const r = await page(url);
    const viewport = meta(r.text, "viewport") || "";
    const imgs = tags(r.text, "img");
    const fixed = (r.text.match(/(?:^|[;"'{\s])(?:min-)?width\s*:\s*([5-9]\d{2}|\d{4,})px/g) || []).length;
    const items: CheckInput[] = [
      /width\s*=\s*device-width/i.test(viewport) ? [true, "Viewport follows the screen width"] : [false, "No device-width viewport", "Phones will show a shrunken desktop page."],
      /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(viewport) ? ["warn", "Zooming is restricted", "People with low vision need to zoom."] : [true, "Zooming is allowed"],
      fixed ? ["warn", `${fixed} wide fixed widths in inline styles`, "These can cause sideways scrolling."] : [true, "No wide fixed widths in inline styles"],
      imgs.length && imgs.filter((i) => i.srcset || i.loading).length === 0 ? ["warn", "Images aren't adapted", "Consider srcset and lazy loading."] : [true, "Images look reasonable"],
    ];
    return result(worst(items), "Basic mobile settings checked. This reads the HTML; use the screenshot tool to see the phone layout.", checks(items));
  },
  schema: async ({ url }) => {
    const r = await page(url);
    const blocks = [...r.text.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim());
    const items: CheckInput[] = [];
    const found = new Set<string>();
    const walk = (x: any) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") { if (x["@type"]) [x["@type"]].flat().forEach((t) => found.add(String(t))); Object.values(x).forEach(walk); } };
    blocks.forEach((b, i) => {
      try {
        const j = JSON.parse(b);
        walk(j);
        const context = [j].flat().every((o) => o?.["@context"]);
        items.push(context ? [true, `Block ${i + 1} is valid JSON`] : ["warn", `Block ${i + 1} has no @context`]);
      } catch (e) { items.push([false, `Block ${i + 1} is not valid JSON`, (e as Error).message]); }
    });
    const micro = (r.text.match(/\sitemtype\s*=/gi) || []).length;
    const test = links([["Test eligibility with Google's Rich Results Test", `https://search.google.com/test/rich-results?url=${encodeURIComponent(r.url)}`]]);
    if (!blocks.length) return result("warn", micro ? `No JSON-LD, but ${micro} microdata items were found.` : "No structured data found in the page's HTML.", test);
    return result(worst(items), `${blocks.length} JSON-LD block${blocks.length > 1 ? "s" : ""} found.`, checks(items), list([...found], "Types declared"), test);
  },
  "open-graph": async ({ url }) => {
    const r = await page(url);
    const og = tags(r.text, "meta").filter((m) => /^(og|twitter):/i.test(m.property || m.name || "")).map((m) => [m.property || m.name, m.content || ""]);
    const items: CheckInput[] = ["og:title", "og:description", "og:image", "og:url"].map((k) => (meta(r.text, k) ? [true, `${k} is set`] : [k === "og:url" ? "warn" : false, `${k} is missing`]));
    const img = meta(r.text, "og:image");
    return result(worst(items), og.length ? "Sharing tags read." : "This page has no sharing tags.", checks(items), img ? { title: "Preview image", image: { src: abs(img, r.url), alt: "Image used when the page is shared" } } : null, table(["Tag", "Value"], og));
  },
  "google-index": async ({ url }) => {
    const r = await get(url);
    const u = new URL(r.url);
    const txt = await robotsTxt(r.url).catch(() => null);
    const tagged = noindexOf(r);
    const canon = rel(r.text, "canonical")[0]?.href;
    const items: CheckInput[] = [
      r.status === 200 ? [true, "Page loads (status 200)"] : [false, `Page answers with status ${r.status}`],
      tagged.length ? [false, "Page asks not to be indexed", tagged.join(" ")] : [true, "No noindex instruction"],
      txt && robotsBlocks(txt, u.pathname + u.search) ? [false, "robots.txt blocks this page"] : [true, "robots.txt allows this page"],
      canon && abs(canon, r.url).replace(/\/$/, "") !== r.url.replace(/\/$/, "") ? ["warn", "Canonical points elsewhere", canon] : [true, "No canonical pointing elsewhere"],
    ];
    return result(worst(items) === "good" ? "info" : worst(items), worst(items) === "good" ? "Nothing here blocks indexing. Only Google can say whether it is indexed." : "Something may keep this page out of search.", checks(items), links([["See whether Google shows it", `https://www.google.com/search?q=${encodeURIComponent(`site:${u.host}${u.pathname}`)}`], ["Open Google Search Console", "https://search.google.com/search-console"]], "Confirm with Google"));
  },
  hreflang: async ({ url }) => {
    const r = await page(url);
    const alts = rel(r.text, "alternate").filter((l) => l.hreflang).map((l) => [l.hreflang, abs(l.href || "", r.url)]);
    if (!alts.length) return result("info", "No hreflang tags in the page's HTML. A single-language site needs none.");
    const items: CheckInput[] = [
      alts.every(([c]) => /^(x-default|[a-z]{2,3}(-[A-Za-z]{4})?(-([A-Za-z]{2}|\d{3}))?)$/i.test(c)) ? [true, "Language codes are well formed"] : [false, "Some language codes are invalid"],
      new Set(alts.map(([c]) => c.toLowerCase())).size === alts.length ? [true, "No duplicate codes"] : [false, "A language code appears twice"],
      alts.some(([, h]) => h.replace(/\/$/, "") === r.url.replace(/\/$/, "")) ? [true, "The page lists itself"] : ["warn", "The page doesn't list itself"],
      alts.some(([c]) => c.toLowerCase() === "x-default") ? [true, "x-default is set"] : ["warn", "No x-default version"],
    ];
    return result(worst(items), `${alts.length} language versions declared.`, checks(items), table(["Language", "Address"], alts));
  },
  noindex: async ({ url }) => {
    const r = await page(url);
    const found = noindexOf(r);
    return found.length ? result("bad", "This page asks search engines not to index it.", list(found, "Found")) : result("good", "No noindex instruction found.", rows([["Page", r.url]]));
  },

  "page-speed": async ({ url }, env) => {
    const u = cleanUrl(url).href;
    await resolvePublic(new URL(u).hostname);
    const open = links([["Run it on Google PageSpeed Insights", `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(u)}`]]);
    let j: any;
    try { j = await apiJson(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(u)}&strategy=mobile&category=performance${env.PAGESPEED_API_KEY ? `&key=${env.PAGESPEED_API_KEY}` : ""}`, { timeout: 60000 }); }
    catch (e) { return result("warn", env.PAGESPEED_API_KEY ? (e as Error).message : "Google's free test limit is used up. The site owner needs to add a PageSpeed API key. You can still run it on Google's page.", open); }
    const lh = j.lighthouseResult;
    const score = Math.round((lh?.categories?.performance?.score ?? 0) * 100);
    const metric = (k: string, label: string): [string, string] => [label, lh?.audits?.[k]?.displayValue];
    return result(score >= 90 ? "good" : score >= 50 ? "warn" : "bad", `Mobile performance score: ${score} out of 100.`, rows([metric("first-contentful-paint", "First content appears"), metric("largest-contentful-paint", "Main content appears"), metric("total-blocking-time", "Blocked from responding"), metric("cumulative-layout-shift", "Layout shifting"), metric("speed-index", "Speed index")]), open);
  },
  "tech-stack": async ({ url }) => {
    const r = await page(url);
    const hay = `${r.text}\n${headerText(r.headers)}`;
    const found: string[][] = TECH.filter(([, , re]) => re.test(hay)).map(([kind, name]) => [kind, name]);
    for (const [k, label] of [["server", "Web server"], ["x-powered-by", "Runs on"]]) { const v = r.headers.get(k); if (v) found.push([label, v]); }
    const gen = meta(r.text, "generator");
    if (gen) found.push(["Generator", gen]);
    return result(found.length ? "good" : "info", found.length ? `${found.length} clues found.` : "No recognisable technology clues.", table(["Kind", "Technology"], found));
  },
  "wp-theme": async ({ url }) => {
    const r = await page(url);
    const slugs = [...new Set([...r.text.matchAll(/([^"'()\s]*\/wp-content\/themes\/([a-z0-9._-]+))\//gi)].map((m) => `${m[2]}|${abs(m[1].replace(/\\\//g, "/"), r.url)}`))];
    if (!slugs.length) return result("info", /wp-content|wp-includes/.test(r.text) ? "This looks like WordPress, but the theme folder is hidden." : "This doesn't appear to be a WordPress site.");
    const themes = await Promise.all(slugs.slice(0, 2).map(async (s) => {
      const [slug, base] = s.split("|");
      const css = await get(`${base}/style.css`, { maxBytes: 8000 }).catch(() => null);
      const field = (k: string) => (css?.status === 200 ? css.text.match(new RegExp(`^[\\s*]*${k}:\\s*(.+)$`, "im"))?.[1].trim() : undefined);
      return rows([["Theme name", field("Theme Name") || slug], ["Folder", slug], ["Version", field("Version")], ["Author", field("Author")], ["Parent theme", field("Template")], ["Theme website", field("Theme URI")]]);
    }));
    return result("good", `WordPress theme folder: ${slugs[0].split("|")[0]}.`, ...themes);
  },
  "cdn-check": async ({ url }) => {
    const r = await page(url, 0);
    const cname = await query(new URL(r.url).hostname, "CNAME").catch(() => [] as string[]);
    const hay = `${headerText(r.headers)}\n${cname.join("\n")}`;
    const found = CDN.filter(([, re]) => re.test(hay)).map(([n]) => n);
    return result(found.length ? "good" : "info", found.length ? `Signs of a CDN: ${found.join(", ")}.` : "No common CDN clues found.", rows([["Address checked", r.url], ["Alias (CNAME)", cname.join(", ")], ["Cache status", r.headers.get("cf-cache-status") || r.headers.get("x-cache")], ["Server", r.headers.get("server")]]));
  },
  "page-size": async ({ url }) => {
    const r = await page(url, 3_000_000);
    const assets = new Map<string, string>();
    const add = (href: string | undefined, kind: string) => { const a = href ? abs(href, r.url) : ""; if (/^https?:/.test(a)) assets.set(a, kind); };
    rel(r.text, "stylesheet").forEach((t) => add(t.href, "Styles"));
    tags(r.text, "script").forEach((t) => add(t.src, "Scripts"));
    tags(r.text, "img").forEach((t) => add(t.src, "Images"));
    // Take turns between kinds, so a long list of one kind can't crowd out the others.
    const kinds = ["Styles", "Scripts", "Images"].map((k) => [...assets].filter(([, kind]) => kind === k));
    const some = kinds[0].concat(kinds[1], kinds[2]).map((_, i) => kinds.map((k) => k[i])).flat().filter(Boolean).slice(0, 20);
    const sizes = await inBatches(some, 5, async ([a, kind]) => {
      try {
        const h = await get(a, { method: "HEAD", maxBytes: 0, timeout: 7000, redirects: 3 });
        let n = Number(h.headers.get("content-length"));
        if (!n) n = (await get(a, { maxBytes: 3_000_000, timeout: 7000, redirects: 3 })).size;
        return { a, kind, n };
      } catch { return { a, kind, n: 0 }; }
    });
    const total = r.size + sizes.reduce((s, x) => s + x.n, 0);
    const by = (k: string) => sizes.filter((s) => s.kind === k).reduce((s, x) => s + x.n, 0);
    return result(total < 2e6 ? "good" : total < 5e6 ? "warn" : "bad", `About ${bytes(total)} measured${assets.size > some.length ? ` (${some.length} of ${assets.size} files)` : ""}.`, rows([["Page HTML (unpacked)", bytes(r.size)], ["Images", bytes(by("Images"))], ["Scripts", bytes(by("Scripts"))], ["Styles", bytes(by("Styles"))], ["Not counted", "Fonts, videos and files added by scripts"]]), table(["Largest files", "Size"], sizes.sort((a, b) => b.n - a.n).slice(0, 10).map((s) => [s.a, s.n ? bytes(s.n) : "Unknown"])));
  },
  screenshot: async ({ url, device }, env) => {
    const u = cleanUrl(url);
    await resolvePublic(u.hostname);
    const src = await screenshot(env, u.href, device === "Mobile");
    return result("good", `Screenshot of ${u.hostname}.`, { image: { src, alt: `Screenshot of ${u.hostname}` } });
  },
  favicon: async ({ url }) => {
    const r = await page(url);
    const declared = tags(r.text, "link").filter((l) => /(^|\s)(icon|apple-touch-icon|shortcut)(\s|$)/i.test(l.rel || "")).map((l) => ({ rel: l.rel, href: abs(l.href || "", r.url), sizes: l.sizes }));
    const all = [...declared, { rel: "default /favicon.ico", href: `${origin(r.url)}/favicon.ico`, sizes: undefined }].slice(0, 8);
    const checked = await Promise.all(all.map(async (i) => {
      if (i.href.startsWith("data:")) return { ...i, ok: true };
      const h = await get(i.href, { maxBytes: 100, timeout: 7000 }).catch(() => null);
      return { ...i, ok: Boolean(h && h.status === 200 && !/text\/html/.test(h.headers.get("content-type") || "")) };
    }));
    const good = checked.filter((c) => c.ok);
    return result(good.length ? "good" : "bad", good.length ? `${good.length} working icon${good.length > 1 ? "s" : ""} found.` : "No working icon found.", good[0] && /^https?:/.test(good[0].href) ? { image: { src: good[0].href, alt: "The site's icon" } } : null, table(["Declared as", "Address", "Size", "Works"], checked.map((c) => [c.rel, c.href.slice(0, 200), c.sizes || "-", c.ok ? "Yes" : "No"])));
  },

  "html-validator": async ({ text }) => {
    const j = await apiJson<{ messages: { type: string; subType?: string; lastLine?: number; message: string }[] }>("https://validator.w3.org/nu/?out=json", { method: "POST", headers: { "content-type": "text/html; charset=utf-8" }, body: needText(text) });
    const errors = j.messages.filter((m) => m.type === "error"), warns = j.messages.filter((m) => m.subType === "warning");
    return result(errors.length ? "bad" : warns.length ? "warn" : "good", `${errors.length} errors, ${warns.length} warnings.`, table(["Line", "Kind", "Message"], j.messages.slice(0, 100).map((m) => [m.lastLine ?? "-", m.subType || m.type, m.message])));
  },
  "css-validator": async ({ text }) => {
    const j = await apiJson<{ cssvalidation: { errors?: { line: number; message: string }[]; warnings?: { line: number; message: string }[] } }>(`https://jigsaw.w3.org/css-validator/validator?output=json&profile=css3svg&warning=1&text=${encodeURIComponent(needText(text).slice(0, 6000))}`);
    const errors = j.cssvalidation.errors || [], warns = j.cssvalidation.warnings || [];
    const notes: Section | null = table(["Line", "Kind", "Message"], [...errors.map((e) => [e.line, "error", e.message.trim()]), ...warns.map((w) => [w.line, "warning", w.message.trim()])].slice(0, 100));
    return result(errors.length ? "bad" : warns.length ? "warn" : "good", `${errors.length} errors, ${warns.length} warnings.${String(text).length > 6000 ? " Only the first 6,000 characters were checked." : ""}`, notes);
  },
};
