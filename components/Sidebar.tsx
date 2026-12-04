"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import Icon from "./Icon";
import { tools, toolById, cats } from "@/lib/catalog";

const NAV = [["/", "Home", "home"], ["/tools", "All tools", "tools"], ["/providers", "Providers", "providers"], ["/guides", "Guides", "guides"]];

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname();
  const current = path.startsWith("/tools/") ? toolById(path.slice(7).replace(/\/$/, ""))?.cat : undefined;
  return (
    <aside id="side" className={open ? "open" : undefined} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) onClose(); }}>
      <div className="side-head">
        <Logo />
        <button type="button" className="icon-btn only-small" aria-label="Close menu" onClick={onClose}><Icon name="close" /></button>
      </div>
      <nav aria-label="Main" className="side-nav">
        {NAV.map(([href, label, icon]) => (
          <Link key={href} href={href} aria-current={path === href || (href !== "/" && href !== "/tools" && path.startsWith(`${href}/`)) ? "page" : undefined}>
            <Icon name={icon} />{label}
          </Link>
        ))}
      </nav>
      <p className="side-label" id="side-cats">Tools</p>
      <nav aria-labelledby="side-cats" className="side-nav">
        {Object.entries(cats).map(([k, v]) => (
          <Link key={k} href={`/tools#${k}`} aria-current={current === k ? "true" : undefined}>
            <span className={`swatch c-${k}`}><Icon name={k} /></span>{v}
            <small>{tools.filter((t) => t.cat === k).length}</small>
          </Link>
        ))}
      </nav>
      <div className="side-foot"><Link className="btn yellow" href="/guides/start-here">New here? Start</Link></div>
    </aside>
  );
}
