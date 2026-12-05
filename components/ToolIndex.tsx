"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { tools, cats } from "@/lib/catalog";
import { why } from "@/lib/why";

export default function ToolIndex() {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = tools.filter((t) => words.every((w) => `${t.name} ${t.what} ${t.when} ${why[t.id]} ${cats[t.cat]} ${t.id}`.toLowerCase().includes(w)));
  return (
    <>
      <label className="field tool-filter">Find a tool<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “email” or “speed”" /></label>
      <p role="status">{shown.length} tools</p>
      <nav className="chips" aria-label="Tool groups">{Object.entries(cats).filter(([k]) => shown.some((t) => t.cat === k)).map(([k, v]) => <a key={k} href={`#${k}`}>{v}</a>)}</nav>
      {!shown.length && <div className="empty"><h2>No tool matches “{q}”</h2><p>Try a shorter word, such as “dns” or “speed”.</p><button type="button" className="btn" onClick={() => setQ("")}>Show all tools</button></div>}
      {Object.entries(cats).map(([k, v]) => {
        const group = shown.filter((t) => t.cat === k);
        return group.length ? (
          <section key={k} id={k} className="group">
            <h2><span className={`swatch c-${k}`}><Icon name={k} /></span>{v}</h2>
            <ul className="tool-grid">{group.map((t) => <li key={t.id}><Link href={`/tools/${t.id}`} prefetch={false}><b>{t.name}</b><span>{t.what}</span></Link></li>)}</ul>
          </section>
        ) : null;
      })}
    </>
  );
}
