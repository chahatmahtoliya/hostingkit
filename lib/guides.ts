// Guides and host profiles for pages. Server only: client components use content/search.gen.json through lib/search.ts.
import { guides, hosts } from "@/content/index.gen";
import { siteUrl } from "./site";
import { brand } from "./data";
import { authorLd } from "./author";

export { guides, hosts };
export const guideById = (id: string) => guides.find((g) => g.id === id);
export const hostById = (id: string) => hosts.find((h) => h.id === id);
export const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/** The brand is added only when the title still fits in a search result. */
export const pageTitle = (s: string) => (s.length > 47 ? { absolute: s } : s);
export const longDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const org = { "@type": "Organization", name: brand, url: siteUrl };
export const articleLd = (path: string, headline: string, description: string, modified: string) => ({
  "@context": "https://schema.org", "@type": "Article", headline, description, dateModified: modified, mainEntityOfPage: `${siteUrl}${path}`, inLanguage: "en", author: authorLd, publisher: org,
});
export const crumbLd = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${siteUrl}${path}` })),
});
