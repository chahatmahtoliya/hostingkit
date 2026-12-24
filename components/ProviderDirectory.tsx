"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { providers, types, regions } from "@/lib/data";
import ProviderList from "./Providers";

export default function ProviderDirectory({ type }: { type: string }) {
  const router = useRouter();
  const [region, setRegion] = useState("");
  const [name, setName] = useState("");
  const list = providers
    .filter((p) => (!type || p.types.includes(type)) && (!region || p.regions.includes(region)) && p.name.toLowerCase().includes(name.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <nav className="tabs" aria-label="Hosting type">
        <Link href="/providers" aria-current={type ? undefined : "page"} scroll={false}>All types</Link>
        {types.map((t) => <Link key={t.id} href={`/providers/${t.id}`} aria-current={type === t.id ? "page" : undefined} scroll={false}>{t.short}</Link>)}
      </nav>
      <div className="filters">
        <label className="field">Server location
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Anywhere</option>
            {Object.entries(regions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="field">Provider name<input type="search" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <p role="status">{list.length} {list.length === 1 ? "provider" : "providers"}</p>
      </div>
      <ProviderList list={list} empty={<div className="empty"><h2>No providers match these filters</h2><p>Try another location or hosting type.</p><button type="button" className="btn light" onClick={() => { setRegion(""); setName(""); if (type) router.push("/providers"); }}>Clear filters</button></div>} />
    </>
  );
}
