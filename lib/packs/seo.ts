import { result, rows, table, checks, list, pre, UserError } from "../result";
import { tool, f, area, sel, opt, need, lines, escapeHtml, webUrl, type Pack } from "./def";

const url = () => f("url", "Page address", "https://example.com");
const server = (id: string, name: string, what: string, when: string, read: string, why: string): Pack => ({ id, cat: "seo", run: "server", name, inputs: [url()], what, when, read, why });
const ld = (data: unknown) => `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n</script>`;
const code = (summary: string, text: string, title: string) => result("good", summary, pre(text, title));
const pairs = (v: string, what: string) => lines(need(v, what)).filter((l) => l.trim()).map((l) => {
  const [a, ...b] = l.split("|");
  if (!a.trim() || !b.join("|").trim()) throw new UserError(`Write each line as: first part | second part. Problem line: ${l.slice(0, 60)}`);
  return [a.trim(), b.join("|").trim()];
});
const slug = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

export const seoPack: Pack[] = [
  server("seo-audit", "SEO Page Audit", "Checks one page for the basics search engines read, and lists what to fix first.", "Before publishing a page, or when it gets no search visits.", "Fix failures first, then warnings. Passing everything doesn't promise a ranking.", "A single missing title or a hidden noindex can keep a good page out of search. One report finds them together."),
  server("heading-checker", "Heading Structure Checker", "Lists a page's headings in order and spots missing or skipped levels.", "When writing or restructuring a page.", "Aim for one main (H1) heading, then H2 sections, then H3 inside them.", "Headings are the page's outline. Search engines and screen reader users move through the page by them."),
  server("image-alt-checker", "Image Alt Text Checker", "Finds images that have no text description.", "After adding photos to a page.", "Decorative images may have an empty description; meaningful ones need a short one.", "Blind visitors hear the description, and image search uses it. Without it the picture says nothing to either."),
  server("link-analyzer", "Internal and External Link Analyzer", "Shows where a page links, with the words used for each link.", "When improving how pages on your site connect.", "Use link words that say where the link goes, not “click here”.", "Links help visitors and search engines find your other pages. Pages nothing links to are easily missed."),

  tool("seo", "serp-preview", "Google Result Preview", [f("title", "Page title", "Fresh Cakes in Pune | Sweet Home Bakery"), area("description", "Meta description", "Order eggless and custom cakes with same-day delivery in Pune."), f("url", "Page address", "https://example.com/cakes")],
    ["Shows roughly how your title and description may appear in search.", "While writing titles and descriptions.", "Cut-off points are approximate, and Google sometimes writes its own text.", "This short block decides whether someone clicks you or the result below."],
    ({ title, description, url }) => {
      const t = need(title, "a title"), d = need(description, "a description"), u = webUrl(url);
      const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
      const list = [[t.length >= 30 && t.length <= 60 ? true : "warn", `Title is ${t.length} characters`, "About 30 to 60 usually shows in full."], [d.length >= 70 && d.length <= 160 ? true : "warn", `Description is ${d.length} characters`, "About 70 to 160 usually shows in full."]] as [boolean | "warn", string, string][];
      return result(list.every((c) => c[0] === true) ? "good" : "warn", "Here is an approximate preview.", pre(`${u.hostname}${u.pathname === "/" ? "" : u.pathname}\n${cut(t, 60)}\n${cut(d, 160)}`, "Preview"), checks(list, "Length"));
    }),

  tool("seo", "meta-tag-generator", "Meta Tag and Open Graph Generator", [f("title", "Page title", "Sweet Home Bakery"), area("description", "Description", "Eggless and custom cakes in Pune."), f("url", "Page address", "https://example.com"), f("image", "Share image address (optional)", "https://example.com/share.jpg", opt)],
    ["Writes the title, description and sharing tags for a page.", "When creating a new page.", "Paste inside the <head> of that page. Use different text on every page.", "These tags control how your page looks in search and when shared on WhatsApp or social media."],
    ({ title, description, url, image }) => {
      const t = escapeHtml(need(title, "a title")), d = escapeHtml(need(description, "a description")), u = escapeHtml(webUrl(url).href), i = image?.trim() ? escapeHtml(webUrl(image, "an image address").href) : "";
      return code("Paste this into your page's <head>.", [`<title>${t}</title>`, `<meta name="description" content="${d}">`, `<link rel="canonical" href="${u}">`, `<meta property="og:type" content="website">`, `<meta property="og:title" content="${t}">`, `<meta property="og:description" content="${d}">`, `<meta property="og:url" content="${u}">`, i && `<meta property="og:image" content="${i}">`, `<meta name="twitter:card" content="${i ? "summary_large_image" : "summary"}">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`].filter(Boolean).join("\n"), "Your tags");
    }),

  tool("seo", "schema-generator", "Schema Markup Generator", [sel("kind", "What is the page about?", ["Local business", "Organisation", "Article", "Product"]), f("name", "Name or headline", "Sweet Home Bakery"), f("url", "Page address", "https://example.com"), area("description", "Short description", "Custom cakes in Pune."), f("extra", "Phone (business), author (article) or price in INR (product)", "", opt)],
    ["Writes structured data that tells search engines what a page is.", "For a business, article or product page.", "Only include true details that visitors can also see on the page.", "Structured data can help search engines show extra details such as price or author. It is never guaranteed."],
    ({ kind, name, url, description, extra }) => {
      const n = need(name, "a name"), u = webUrl(url).href, d = need(description, "a description"), x = extra?.trim();
      const type = { "Local business": "LocalBusiness", Organisation: "Organization", Article: "Article", Product: "Product" }[kind] || "Organization";
      const more = type === "Article" ? { headline: n, ...(x && { author: { "@type": "Person", name: x } }) } : type === "Product" ? { name: n, ...(x && { offers: { "@type": "Offer", price: x.replace(/[^\d.]/g, ""), priceCurrency: "INR" } }) } : { name: n, ...(x && { telephone: x }) };
      return code("Paste this into the page's HTML.", ld({ "@context": "https://schema.org", "@type": type, ...more, url: u, description: d }), "JSON-LD");
    }),

  tool("seo", "faq-schema-generator", "FAQ Schema Generator", [area("items", "One question per line: question | answer", "Do you deliver? | Yes, across Pune.\nAre cakes eggless? | Yes, all of them.")],
    ["Turns questions and answers into FAQ structured data.", "When a page has a questions section.", "The same questions and answers must be visible on the page. Google shows FAQ extras only for some sites.", "It labels each question and answer so machines can't confuse them."],
    ({ items }) => code("Paste this into the page that shows these questions.", ld({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pairs(items, "your questions").map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }), "JSON-LD")),

  tool("seo", "breadcrumb-schema-generator", "Breadcrumb Schema Generator", [area("items", "One step per line: name | address", "Home | https://example.com\nCakes | https://example.com/cakes")],
    ["Writes structured data for the trail from your home page to this page.", "On sites with categories and sub-pages.", "List the steps in order, starting at the home page.", "Search results can show a readable trail instead of a long address."],
    ({ items }) => code("Paste this into the page's HTML.", ld({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: pairs(items, "the steps").map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: webUrl(u).href })) }), "JSON-LD")),

  tool("seo", "robots-txt-generator", "robots.txt Generator", [sel("rule", "Who may visit?", ["Allow all robots", "Allow search, block AI training bots", "Block all robots"]), area("block", "Folders to keep robots out of, one per line (optional)", "/admin\n/cart", opt), f("sitemap", "Sitemap address (optional)", "https://example.com/sitemap.xml", opt)],
    ["Creates the file that tells robots where they may go.", "When launching a site.", "Save it as robots.txt at the top of your site. It is a request, not a lock.", "One wrong line can remove a whole site from search, so start from a correct file."],
    ({ rule, block, sitemap }) => {
      const folders = lines(block || "").map((l) => l.trim()).filter(Boolean).map((l) => `Disallow: /${l.replace(/^\/+/, "")}`);
      const out = rule === "Block all robots" ? ["User-agent: *", "Disallow: /"] : ["User-agent: *", ...(folders.length ? folders : ["Disallow:"])];
      if (rule === "Allow search, block AI training bots") for (const bot of ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot"]) out.push("", `User-agent: ${bot}`, "Disallow: /");
      if (sitemap?.trim()) out.push("", `Sitemap: ${webUrl(sitemap, "a sitemap address").href}`);
      return result(rule === "Block all robots" ? "warn" : "good", rule === "Block all robots" ? "Careful: this keeps your whole site out of search." : "Save this as robots.txt.", pre(out.join("\n"), "robots.txt"));
    }),

  tool("seo", "sitemap-generator", "XML Sitemap Generator", [area("urls", "Page addresses, one per line", "https://example.com/\nhttps://example.com/about")],
    ["Makes a sitemap file from a list of your pages.", "When your site has no sitemap, or you added pages by hand.", "Upload as sitemap.xml and submit it in Google Search Console.", "A sitemap helps search engines find pages that few links point to."],
    ({ urls }) => {
      const all = [...new Set(lines(need(urls, "your page addresses")).filter((l) => l.trim()).map((l) => webUrl(l).href))];
      if (all.length > 5000) throw new UserError("List up to 5,000 addresses at a time.");
      const hosts = new Set(all.map((u) => new URL(u).host));
      return result(hosts.size > 1 ? "warn" : "good", hosts.size > 1 ? "These addresses are on different sites. A sitemap should list one site only." : `Sitemap with ${all.length} page${all.length === 1 ? "" : "s"}.`,
        pre(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`).join("\n")}\n</urlset>`, "sitemap.xml"));
    }),

  tool("seo", "slug-generator", "URL Slug Generator", [area("titles", "Page titles, one per line", "10 Best Cakes for Birthdays & Parties!")],
    ["Turns titles into clean page addresses.", "When naming a new page or article.", "Choose the address once. If you change it later, redirect the old one.", "Short readable addresses are easier to share and trust than strings of symbols."],
    ({ titles }) => {
      const body = lines(need(titles, "a title")).filter((l) => l.trim()).slice(0, 200).map((l) => [l.trim(), slug(l)]);
      if (body.every(([, s]) => !s)) throw new UserError("Those titles have no letters or numbers to use.");
      return result("good", "Here are your page addresses.", table(["Title", "Slug"], body), pre(body.map((r) => r[1]).join("\n"), "Copy"));
    }),

  tool("seo", "utm-builder", "Campaign Link (UTM) Builder", [f("url", "Page address", "https://example.com/offer"), f("source", "Where is the link shared? (source)", "instagram"), f("medium", "Kind of link (medium)", "social"), f("campaign", "Campaign name", "diwali-sale")],
    ["Adds labels to a link so analytics can tell where visitors came from.", "Before sharing a link in an advert, email or post.", "Use the same spelling every time, in lower case. Don't tag links inside your own site.", "Without labels you can't tell which post or advert actually brought visitors."],
    ({ url, source, medium, campaign }) => {
      const u = webUrl(url);
      for (const [k, v] of [["utm_source", source], ["utm_medium", medium], ["utm_campaign", campaign]]) u.searchParams.set(k, need(v, k.slice(4)).toLowerCase().replace(/\s+/g, "-"));
      return code("Share this link.", u.href, "Tagged link");
    }),

  tool("seo", "hreflang-generator", "Hreflang Tag Generator", [area("items", "One version per line: language code | address", "en-in | https://example.com/\nhi-in | https://example.com/hi/"), f("fallback", "Address for everyone else (optional)", "https://example.com/", opt)],
    ["Writes tags that point search engines to each language version.", "When the same page exists in several languages or countries.", "Put the same full set on every version, including itself.", "It helps a Hindi reader get the Hindi page instead of the English one."],
    ({ items, fallback }) => {
      const out = pairs(items, "your language versions").map(([lang, u]) => {
        if (!/^[a-z]{2,3}(-[a-z]{4})?(-([a-z]{2}|\d{3}))?$/i.test(lang)) throw new UserError(`“${lang}” isn't a language code. Use codes such as en, en-IN or hi.`);
        return `<link rel="alternate" hreflang="${lang}" href="${escapeHtml(webUrl(u).href)}">`;
      });
      if (fallback?.trim()) out.push(`<link rel="alternate" hreflang="x-default" href="${escapeHtml(webUrl(fallback).href)}">`);
      return result("good", "Add these to the <head> of every version.", pre(out.join("\n"), "Tags"), list(["Language comes first, then country: en-GB, not GB-en."]));
    }),
];

export { slug };
