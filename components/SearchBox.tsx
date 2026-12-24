"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { suggestions } from "@/lib/search";

export default function SearchBox({ big = false, initial = "" }: { big?: boolean; initial?: string }) {
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const items = open && q.trim() ? [...suggestions(q), { label: `Search for “${q.trim()}”`, kind: "All results", href: `/search?q=${encodeURIComponent(q.trim())}` }] : [];

  useEffect(() => { setQ(initial); }, [initial]);
  // "/" or Ctrl+K jumps to search from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const combo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
      const slash = e.key === "/" && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
      if (!combo && !slash) return;
      if (input.current?.offsetParent) { e.preventDefault(); input.current.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => { setOpen(false); setActive(-1); input.current?.blur(); router.push(href); };

  return (
    <form className={`search${big ? " big" : ""}`} role="search" data-clarity-mask="true" autoComplete="off" action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        if (items[active]) return go(items[active].href);
        if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`); else input.current?.focus();
      }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <label className="sr-only" htmlFor={id}>Search tools, hosting, domains and guides</label>
      <input ref={input} id={id} name="q" type="search" value={q} role="combobox" aria-autocomplete="list" aria-expanded={items.length > 0} aria-controls={`${id}-list`}
        aria-activedescendant={active > -1 ? `${id}-${active}` : undefined} spellCheck={false}
        placeholder={big ? "Try “SSL check” or “VPS in India”" : "Search tools and hosting"}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && items.length) { e.preventDefault(); setOpen(false); }
          if (!items.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
          e.preventDefault();
          setActive((a) => (e.key === "ArrowDown" ? (a + 1) % items.length : a <= 0 ? items.length - 1 : a - 1));
        }} />
      {big ? <button className="btn" type="submit">Search</button> : <><kbd>Ctrl K</kbd><button className="icon-btn" type="submit" aria-label="Search"><Icon name="search" /></button></>}
      <ul id={`${id}-list`} className="suggest" role="listbox" aria-label="Suggestions" hidden={!items.length}>
        {items.map((s, i) => (
          <li key={s.href + s.label} id={`${id}-${i}`} role="option" aria-selected={i === active}>
            <a href={s.href} tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={(e) => { e.preventDefault(); go(s.href); }}><span>{s.label}</span><small>{s.kind}</small></a>
          </li>
        ))}
      </ul>
    </form>
  );
}
