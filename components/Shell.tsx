"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchBox from "./SearchBox";
import Logo from "./Logo";
import Icon from "./Icon";
import Motion from "./Motion";
import Sidebar, { NAV, isCurrent } from "./Sidebar";
import { cats, tools } from "@/lib/catalog";

export default function Shell({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<"" | "search" | "menu">("");
  const [side, setSide] = useState(true);
  const path = usePathname();
  const head = useRef<HTMLElement>(null);
  const searching = path !== "/search";

  useEffect(() => { setPanel(""); }, [path]);
  // The choice is kept, and app/layout.tsx applies it before the page is drawn.
  useEffect(() => { setSide(document.documentElement.dataset.side !== "off"); }, []);
  const toggleSide = () => {
    const show = !side;
    setSide(show);
    document.documentElement.dataset.side = show ? "on" : "off";
    try { localStorage.setItem("side", show ? "on" : "off"); } catch { /* storage blocked */ }
  };
  useEffect(() => {
    if (panel === "search") head.current?.querySelector<HTMLInputElement>("input[type=search]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panel && !e.defaultPrevented) {
        setPanel("");
        head.current?.querySelector<HTMLButtonElement>(`[aria-controls=${panel}-panel]`)?.focus();
      }
      // On a wide screen the search box answers this itself; here its panel has to open first.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !e.defaultPrevented && searching) { e.preventDefault(); setPanel("search"); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [panel, searching]);

  // The menu's close button only exists on small screens, so growing past that closes the menu.
  useEffect(() => {
    const wide = matchMedia("(min-width: 861px)");
    const close = () => { if (wide.matches) setPanel(""); };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const toggle = (p: "search" | "menu") => setPanel((now) => (now === p ? "" : p));
  return (
    <div className="shell">
      <Motion />
      <header id="top" ref={head} className={panel}>
        <div className="top-row">
          <div className="top-logo"><Logo /></div>
          <button type="button" className="icon-btn side-btn" aria-label={side ? "Hide sidebar" : "Show sidebar"} title={side ? "Hide sidebar" : "Show sidebar"} aria-expanded={side} aria-controls="side" onClick={toggleSide}><Icon name="sidebar" /></button>
          {searching && <div id="search-panel" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setPanel(""); }}><SearchBox /></div>}
          <nav className="top-nav" aria-label="Header">
            <ul>{NAV.filter((n) => n.href !== "/").map(({ href, label, under }) => <li key={href}><Link href={href} aria-current={isCurrent(path, href, under)}>{label}</Link></li>)}</ul>
          </nav>
          <div className="top-act">
            <Link className="btn" href="/#anything" onClick={(e) => { if (path !== "/") return; e.preventDefault(); setPanel(""); scrollTo({ top: 0 }); document.getElementById("anything")?.focus({ preventScroll: true }); }}>Check a website</Link>
            {searching && <button type="button" className="icon-btn" aria-label={panel === "search" ? "Close search" : "Search"} aria-expanded={panel === "search"} aria-controls="search-panel" onClick={() => toggle("search")}><Icon name={panel === "search" ? "close" : "search"} /></button>}
            <button type="button" className="icon-btn" aria-label={panel === "menu" ? "Close menu" : "Open menu"} aria-expanded={panel === "menu"} aria-controls="menu-panel" onClick={() => toggle("menu")}><Icon name={panel === "menu" ? "close" : "menu"} /></button>
          </div>
        </div>
        <nav id="menu-panel" aria-label="Menu" hidden={panel !== "menu"} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setPanel(""); }}>
          <ul className="menu-main">{NAV.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          <h2>Tools by subject</h2>
          <ul>{Object.entries(cats).map(([k, v]) => <li key={k}><Link href={`/tools#${k}`}>{v}<span>{tools.filter((t) => t.cat === k).length}</span></Link></li>)}</ul>
        </nav>
      </header>
      <div className="frame">
        <Sidebar path={path} />
        <div className="column" inert={panel === "menu"}>{children}</div>
      </div>
    </div>
  );
}
