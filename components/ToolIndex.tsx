"use client";
import { useEffect, useState } from "react";
import Rows from "./Rows";
import CardArt, { TONE } from "./CardArt";
import { tools, cats, type Tool } from "@/lib/catalog";
import { why } from "@/lib/why";

const row = (t: Tool) => ({ href: `/tools/${t.id}`, name: t.name, text: t.what });
const groups = Object.entries(cats).map(([id, name]) => ({ id, name, list: tools.filter((t) => t.cat === id) }));

// Tools whose name matches come first, then those that only mention the words.
function find(q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (s: string) => words.every((w) => s.toLowerCase().includes(w));
  const rank = (t: Tool) => (t.name.toLowerCase().startsWith(words[0]) && has(t.name) ? 0 : has(`${t.name} ${t.id}`) ? 1 : has(`${t.name} ${t.what} ${cats[t.cat]}`) ? 2 : has(`${t.name} ${t.what} ${t.when} ${why[t.id]} ${cats[t.cat]}`) ? 3 : 9);
  return tools.map((t) => [rank(t), t] as const).filter(([n]) => n < 9).sort((a, b) => a[0] - b[0]).map(([, t]) => t);
}

export default function ToolIndex() {
  const [q, setQ] = useState("");
  // On a phone each group is closed until asked for; on a wide screen all are shown.
  const [open, setOpen] = useState<string[]>([]);
  const found = q.trim() ? find(q) : null;

  // A link to /tools#security opens that group, from here or from the menu.
  useEffect(() => {
    const show = (hash: string) => { const id = hash.slice(1); if (cats[id]) setOpen((o) => [...o, id]); return !!cats[id]; };
    const go = (hash: string) => { if (show(hash)) { setQ(""); setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60); } };
    go(location.hash);
    const onHash = () => go(location.hash);
    const onClick = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.("a"); if (a?.pathname === "/tools" && a.hash) go(a.hash); };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => { window.removeEventListener("hashchange", onHash); document.removeEventListener("click", onClick); };
  }, []);

  return (
    <>
      <div className="filter-bar">
        <label className="field">Find a tool<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “email” or “speed”" /></label>
        <p role="status">{found ? `${found.length} of ${tools.length} tools` : `${tools.length} tools`}</p>
      </div>
      {found ? (
        found.length ? <Rows two items={found.map(row)} />
          : <div className="empty"><h2>No tool matches “{q}”</h2><p>Try a shorter word, such as “dns” or “speed”.</p><button type="button" className="btn light" onClick={() => setQ("")}>Show all tools</button></div>
      ) : (
        <div className="index">
          <div>
            {groups.map((g) => {
              const on = open.includes(g.id);
              return (
                <section key={g.id} id={g.id} className={on ? "group open" : "group"}>
                  <h2><span className={`chip ${TONE[g.id]}`}><CardArt name={g.id} /></span><span className="only-wide">{g.name} <small>{g.list.length} tools</small></span><button type="button" className="only-small" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== g.id) : [...open, g.id])}>{g.name}<span>{g.list.length}</span></button></h2>
                  <Rows two items={g.list.map(row)} />
                </section>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
