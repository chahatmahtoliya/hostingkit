// SEO checks that read one page.
import { UserError, result, rows, table, checks, list, worst, bytes, type CheckInput } from "../result";
import { get } from "./net";
import { tags, rel, abs } from "./web";
import type { Handlers } from "./types";

const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" })[e as string]!);
const strip = (html: string) => html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
const textOf = (html: string) => decode(html.replace(/<img\b[^>]*\balt\s*=\s*["']([^"']*)["'][^>]*>/gi, " $1 ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const headings = (html: string) => [...strip(html).matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: Number(m[1]), text: textOf(m[2]) }));

async function load(url: unknown) {
  const r = await get(url, { maxBytes: 1_500_000 });
  if (r.status >= 400) throw new UserError(`The page answered with error ${r.status}, so it couldn't be checked.${r.status === 403 ? " The site may block automated visits." : ""}`);
  return r;
}

function headingChecks(h: { level: number; text: string }[]): CheckInput[] {
  const h1 = h.filter((x) => x.level === 1).length;
  const skipped = h.filter((x, i) => x.level > (i ? h[i - 1].level : 0) + 1).length;
  return [
    [h1 === 1 ? true : h1 ? "warn" : false, h1 === 1 ? "One main (H1) heading" : h1 ? `${h1} main (H1) headings` : "No main (H1) heading"],
    [skipped ? "warn" : true, skipped ? `Heading levels are skipped ${skipped} time${skipped === 1 ? "" : "s"}` : "No levels are skipped"],
    h.some((x) => !x.text) && ["warn", "Some headings are empty"],
  ];
}
const noAlt = (html: string) => tags(html, "img").filter((i) => i.alt === undefined);

export const seoTools: Handlers = {
  "heading-checker": async ({ url }) => {
    const page = await load(url);
    const h = headings(page.text);
    if (!h.length) return result("bad", "This page has no headings in its HTML.", list(["Add one H1 saying what the page is about.", "If the page is built by JavaScript, headings may appear only in a browser."]));
    const c = headingChecks(h);
    return result(worst(c), `${h.length} heading${h.length === 1 ? "" : "s"} found.`, checks(c), table(["Level", "Heading"], h.slice(0, 100).map((x) => [`H${x.level}`, x.text.slice(0, 120) || "(empty)"]), "In page order"));
  },

  "image-alt-checker": async ({ url }) => {
    const page = await load(url);
    const all = tags(strip(page.text), "img"), missing = noAlt(strip(page.text));
    if (!all.length) return result("info", "No images were found in the page's HTML.");
    const empty = all.filter((i) => i.alt !== undefined && !i.alt.trim()).length;
    return result(missing.length ? "warn" : "good", missing.length ? `${missing.length} of ${all.length} images have no description.` : `All ${all.length} images have a description setting.`,
      rows([["Images", all.length], ["With a description", all.length - missing.length - empty], ["Marked as decoration (empty)", empty], ["Missing", missing.length]]),
      table(["Image missing a description"], missing.slice(0, 60).map((i) => [abs(i["data-src"] || i.src || "", page.url).slice(0, 160) || "(no address)"])));
  },

  "link-analyzer": async ({ url }) => {
    const page = await load(url);
    const site = new URL(page.url).hostname.replace(/^www\./, "");
    const found = [...strip(page.text).matchAll(/<a\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/a>/gi)].flatMap((m) => {
      const a = tags(`<a${m[1]}>`, "a")[0];
      const to = a?.href && !a.href.startsWith("#") ? abs(a.href, page.url) : "";
      if (!/^https?:/.test(to)) return [];
      const host = new URL(to).hostname.replace(/^www\./, "");
      return [{ to, text: textOf(m[2]) || a["aria-label"] || a.title || "", inside: host === site, nofollow: /\bnofollow\b/i.test(a.rel || "") }];
    });
    if (!found.length) return result("warn", "No ordinary links were found in the page's HTML.");
    const empty = found.filter((l) => !l.text).length, vague = found.filter((l) => /^(click here|here|read more|more|link)$/i.test(l.text)).length;
    const c: CheckInput[] = [found.some((l) => l.inside) ? [true, "Links to your own pages"] : ["warn", "No links to your own pages"], [empty ? "warn" : true, empty ? `${empty} links have no readable words` : "Every link has words"], [vague ? "warn" : true, vague ? `${vague} links use vague words such as “read more”` : "No vague link words"]];
    const show = (inside: boolean) => table(["Link words", "Goes to"], found.filter((l) => l.inside === inside).slice(0, 60).map((l) => [l.text.slice(0, 80) || "(none)", `${l.to.slice(0, 140)}${l.nofollow ? " (nofollow)" : ""}`]), inside ? "Within this site" : "To other sites");
    return result(worst(c), `${found.filter((l) => l.inside).length} links within the site and ${found.filter((l) => !l.inside).length} to other sites.`, checks(c), show(true), show(false));
  },

  "seo-audit": async ({ url }) => {
    const page = await load(url);
    const html = page.text, meta = tags(html, "meta");
    const m = (key: string) => meta.find((x) => (x.name || x.property || "").toLowerCase() === key)?.content?.trim();
    const title = textOf(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
    const description = m("description") || "";
    const robots = `${m("robots") || ""} ${page.headers.get("x-robots-tag") || ""}`.toLowerCase();
    const images = tags(strip(html), "img"), missing = noAlt(strip(html)).length;
    const words = textOf(strip(html.replace(/<head[\s\S]*?<\/head>/i, ""))).split(" ").filter(Boolean).length;
    const c: CheckInput[] = [
      /noindex/.test(robots) ? [false, "Search engines are told not to list it", "The page has a noindex setting"] : [true, "Search engines are allowed to list it"],
      page.url.startsWith("https:") ? [true, "Uses a secure (https) address"] : [false, "Uses an insecure (http) address"],
      [title ? (title.length >= 15 && title.length <= 65 ? true : "warn") : false, title ? `Title (${title.length} characters)` : "No title", title.slice(0, 120)],
      [description ? (description.length >= 70 && description.length <= 165 ? true : "warn") : "warn", description ? `Description (${description.length} characters)` : "No meta description", description.slice(0, 180)],
      ...headingChecks(headings(html)),
      [m("viewport") ? true : false, m("viewport") ? "Set up for phone screens" : "No viewport tag for phone screens"],
      [rel(html, "canonical").length ? true : "warn", rel(html, "canonical").length ? "Names its preferred address (canonical)" : "No canonical address"],
      tags(html, "html")[0]?.lang ? [true, "Says which language it is in"] : ["warn", "Doesn't say which language it is in"],
      m("og:title") && m("og:image") ? [true, "Preview set for social sharing"] : ["warn", "No preview image or title for social sharing"],
      [missing ? "warn" : true, missing ? `${missing} of ${images.length} images lack descriptions` : "Images have descriptions"],
      [words >= 200 ? true : "warn", `About ${words} words of text`, words >= 200 ? "" : "Thin pages often struggle. Pages built by JavaScript may show less here."],
    ];
    const bad = c.filter((x) => x && x[0] === false).length, warn = c.filter((x) => x && x[0] === "warn").length;
    c.sort((a, b) => [false, "warn", true].indexOf((a || [true])[0]) - [false, "warn", true].indexOf((b || [true])[0]));
    return result(worst(c), bad || warn ? `${bad} problem${bad === 1 ? "" : "s"} and ${warn} warning${warn === 1 ? "" : "s"}. Start from the top.` : "The page basics are all in place.", checks(c), rows([["Page checked", page.url], ["Page size (HTML)", bytes(page.size)]]));
  },
};
