"use client";
// Provider cards with a side-by-side comparison of up to three.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { providers, types, regions, type Provider } from "@/lib/data";

const typeById = Object.fromEntries(types.map((t) => [t.id, t]));

// Affiliate partners are listed first, always with a label saying so. The rest keep their order.
const featuredFirst = (a: Provider, b: Provider) => Number(!!b.affiliate) - Number(!!a.affiliate);
// Search engines require paid links to be marked as sponsored.
const relFor = (p: Provider) => (p.affiliate ? "sponsored nofollow noopener" : "noopener nofollow");

export default function ProviderList({ list, empty }: { list: Provider[]; empty?: React.ReactNode }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const picks = providers.filter((p) => chosen.includes(p.id)).sort(featuredFirst);
  const ordered = [...list].sort(featuredFirst);

  useEffect(() => {
    try { setChosen((JSON.parse(sessionStorage.getItem("hh-compare") || "[]") as string[]).filter((id) => providers.some((p) => p.id === id)).slice(0, 3)); } catch {}
  }, []);
  const update = (next: string[]) => {
    setChosen(next);
    setNote("");
    try { sessionStorage.setItem("hh-compare", JSON.stringify(next)); } catch {}
  };
  const toggle = (id: string, on: boolean) => {
    if (on && chosen.length >= 3) return setNote("You can compare up to 3. Remove one to add another.");
    update(on ? [...chosen, id] : chosen.filter((x) => x !== id));
  };
  const row = (label: string, cell: (p: Provider) => React.ReactNode) => <tr key={label}><th scope="row">{label}</th>{picks.map((p) => <td key={p.id}>{cell(p)}</td>)}</tr>;
  const yes = (v: boolean) => (v ? <b className="yes">Yes</b> : <span className="no">Not listed</span>);

  return (
    <>
      {ordered.some((p) => p.affiliate) && <p className="disclosure">Featured providers are shown first. Their links are affiliate links: we may earn a commission if you buy, at no extra cost to you.</p>}
      <ul className="providers">
        {!list.length && empty}
        {ordered.map((p) => (
          <li className={p.affiliate ? "provider featured" : "provider"} key={p.id}>
            <div>
              <h3>{p.name}{p.affiliate && <span className="badge">Featured · Affiliate link</span>}</h3>
              <p>{p.line}</p>
              <div className="tags">{p.types.map((id) => <Link key={id} className="tag" style={{ "--c": typeById[id].color } as React.CSSProperties} href={`/providers/${id}`}>{typeById[id].short}</Link>)}</div>
              <p className="where">Locations include {p.regions.map((r) => regions[r]).join(", ")}</p>
            </div>
            <div className="p-act">
              <a className="btn" href={p.url} target="_blank" rel={relFor(p)}>See plans<span className="sr-only"> at {p.name} (opens in a new tab)</span></a>
              <label className="cmp"><input type="checkbox" checked={chosen.includes(p.id)} onChange={(e) => toggle(p.id, e.target.checked)} /> Compare</label>
            </div>
          </li>
        ))}
      </ul>
      {chosen.length > 0 && (
        <div id="tray">
          <div className="wrap">
            <span role="status">{note || `Comparing: ${picks.map((p) => p.name).join(", ")}`}</span>
            <span className="tray-act">
              <button type="button" className="btn light" disabled={picks.length < 2} onClick={() => dialog.current?.showModal()}>{picks.length < 2 ? "Pick one more" : `Compare ${picks.length}`}</button>
              <button type="button" className="link" onClick={() => update([])}>Clear</button>
            </span>
          </div>
        </div>
      )}
      <dialog ref={dialog} aria-label="Provider comparison">
        <div className="d-head"><h2>Side by side</h2><form method="dialog"><button className="btn light">Close</button></form></div>
        <div className="table-wrap">
          <table>
            <thead><tr><td />{picks.map((p) => <th scope="col" key={p.id}>{p.name}</th>)}</tr></thead>
            <tbody>
              {types.map((t) => row(t.short, (p) => yes(p.types.includes(t.id))))}
              {Object.entries(regions).map(([r, name]) => row(`${name} location`, (p) => yes(p.regions.includes(r))))}
              {row("Website", (p) => <a href={p.url} target="_blank" rel={relFor(p)}>See plans{p.affiliate && " (affiliate link)"}</a>)}
            </tbody>
          </table>
        </div>
      </dialog>
    </>
  );
}
