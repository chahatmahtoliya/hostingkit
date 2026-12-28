import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { types, updated } from "@/lib/data";
import { tools } from "@/lib/catalog";
import { guides, hosts } from "@/lib/guides";
import { aboutPages, policiesUpdated } from "@/lib/author";

export default function sitemap(): MetadataRoute.Sitemap {
  const newest = [...guides.map((g) => g.updated), ...hosts.map((h) => h.checked)].sort().at(-1) || updated;
  const entry = (path: string, lastModified: string) => ({ url: `${siteUrl}${path}`, lastModified });
  return [
    ...["/", "/guides", "/providers", "/site-map"].map((p) => entry(p, newest)),
    ...["/tools", ...types.map((t) => `/providers/${t.id}`), ...tools.map((t) => `/tools/${t.id}`)].map((p) => entry(p, updated)),
    ...aboutPages.map(([path]) => entry(path, policiesUpdated)),
    ...guides.map((g) => entry(`/guides/${g.id}`, g.updated)),
    ...hosts.map((h) => entry(`/hosts/${h.id}`, h.checked)),
  ];
}
