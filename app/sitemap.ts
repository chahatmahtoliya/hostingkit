import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { types, guides, updated } from "@/lib/data";
import { tools } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/providers", "/tools", "/guides", ...types.map((t) => `/providers/${t.id}`), ...tools.map((t) => `/tools/${t.id}`), ...guides.map((g) => `/guides/${g.id}`)];
  return paths.map((p) => ({ url: `${siteUrl}${p}`, lastModified: updated }));
}
