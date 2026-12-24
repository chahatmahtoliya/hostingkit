"use client";
import { useState } from "react";
import { glossary } from "@/lib/data";

export default function Glossary() {
  const [q, setQ] = useState("");
  const w = q.trim().toLowerCase();
  const list = glossary.filter(([term, def]) => `${term} ${def}`.toLowerCase().includes(w)).sort((a, b) => Number(b[0].toLowerCase().includes(w)) - Number(a[0].toLowerCase().includes(w)));
  return (
    <>
      <div className="filter-bar">
        <label className="field">Find a word<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “bandwidth”" /></label>
        <p role="status">{list.length} {list.length === 1 ? "word" : "words"}</p>
      </div>
      {list.length ? <dl className="glossary">{list.map(([term, def]) => <div key={term}><dt>{term}</dt><dd>{def}</dd></div>)}</dl>
        : <div className="empty"><h2>“{q}” is not in the glossary</h2><button type="button" className="btn light" onClick={() => setQ("")}>Show all words</button></div>}
    </>
  );
}
