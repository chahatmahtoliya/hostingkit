import { siteUrl } from "./site";

/** The person named on guides and host pages. Everything here must be true and is shown on /about. */
export const author = { name: "Chetan Singh", path: "/about" };
export const contactEmail = "info@hostingkit.site";
/** When the About, How we check, Contact and Privacy pages last changed. */
export const policiesUpdated = "2026-12-28";
export const aboutPages: [href: string, name: string][] = [
  ["/about", "About HostingKit"],
  ["/how-we-check", "How we check facts"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy"],
];
export const authorLd = { "@type": "Person", "@id": `${siteUrl}${author.path}#author`, name: author.name, url: `${siteUrl}${author.path}` };
