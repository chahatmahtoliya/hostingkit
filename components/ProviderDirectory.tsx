"use client";
import { useState } from "react";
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
      <div className="filters">
        <label className="field">Hosting type
          <select value={type} onChange={(e) => router.push(e.target.value ? `/providers/${e.target.value}` : "/providers")}>
            <option value="">All types</option>
            {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className="field">Server location
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Anywhere</option>
            {Object.entries(regions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="field">Provider name<input type="search" value={name} onChange={(e) => setName(e.target.value)} /></label>
      </div>
      <p role="status">{list.length} {list.length === 1 ? "provider" : "providers"}</p>
      <ProviderList list={list} empty={<li className="empty"><h3>No providers match these filters</h3><p>Try another location or hosting type.</p><button type="button" className="btn" onClick={() => { setRegion(""); setName(""); if (type) router.push("/providers"); }}>Clear filters</button></li>} />
    </>
  );
}
