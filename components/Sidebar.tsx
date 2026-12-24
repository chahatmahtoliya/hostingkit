"use client";
import Link from "next/link";
import Logo from "./Logo";
import Icon from "./Icon";
import index from "@/lib/index";
import { tools, toolById, cats } from "@/lib/catalog";

// The guides page is a glossary until the first guide is published.
export const NAV: { href: string; label: string; icon: string; under?: string[] }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/tools", label: "All tools", icon: "tools" },
  { href: "/providers", label: "Hosting", icon: "providers", under: ["/providers/", "/hosts/"] },
  { href: "/guides", label: index.guides.length ? "Guides" : "Glossary", icon: "guides", under: ["/guides/"] },
];

export const isCurrent = (path: string, href: string, under?: string[]) => (path === href ? "page" as const : under?.some((u) => path.startsWith(u)) ? "true" as const : undefined);

export default function Sidebar({ path }: { path: string }) {
  // The frame on a wide screen. Small screens use the menu in the header.
  const current = path.startsWith("/tools/") ? toolById(path.slice(7).replace(/\/$/, ""))?.cat : undefined;
  return (
    <aside id="side">
      <Logo />
      <nav aria-label="Main">
        <ul>{NAV.map(({ href, label, icon, under }) => (
          <li key={href}><Link href={href} aria-current={isCurrent(path, href, under)}><Icon name={icon} />{label}</Link></li>
        ))}</ul>
      </nav>
      <nav aria-labelledby="side-tools">
        <h2 id="side-tools">Tools by subject</h2>
        <ul>{Object.entries(cats).map(([k, v]) => (
          <li key={k}><Link href={`/tools#${k}`} aria-current={current === k ? "true" : undefined}><Icon name={k} />{v}<span>{tools.filter((t) => t.cat === k).length}</span></Link></li>
        ))}</ul>
      </nav>
      {index.guides.some((g) => g.id === "start-here") && <Link className="btn light" href="/guides/start-here">New here? Start with this guide</Link>}
    </aside>
  );
}
