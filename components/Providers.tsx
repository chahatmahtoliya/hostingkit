"use client";
// Provider table with a side-by-side comparison of up to three.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import index from "@/lib/index";
import ProviderLogo from "./ProviderLogo";
import { Glyph } from "./State";
import { providers, types, regions, type Provider } from "@/lib/data";

const typeById = Object.fromEntries(types.map((t) => [t.id, t]));
const places = Object.entries(regions);

// Affiliate partners are listed first, always with a label saying so. The rest keep their order.
const featuredFirst = (a: Provider, b: Provider) => Number(!!b.affiliate) - Number(!!a.affiliate);
// Search engines require paid links to be marked as sponsored.
const relFor = (p: Provider) => (p.affiliate ? "sponsored nofollow noopener" : "noopener nofollow");

// India first, because it is the location most visitors here ask about.
function where(p: Provider) {
  const others = p.regions.filter((r) => r !== "in");
  if (!p.regions.includes("in")) return `India not listed. Servers in ${others.map((r) => regions[r]).join(", ")}`;
  return others.length ? `Servers in India and ${others.length} other ${others.length === 1 ? "region" : "regions"}` : "Servers in India";
}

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
  // Every fact as text, so rows where the chosen providers differ can come first.
  const facts: [string, (p: Provider) => boolean][] = [...types.map((t): [string, (p: Provider) => boolean] => [t.name, (p) => p.types.includes(t.id)]), ...places.map(([r, name]): [string, (p: Provider) => boolean] => [`Servers in ${name}`, (p) => p.regions.includes(r)])];
  const differs = ([, has]: (typeof facts)[number]) => new Set(picks.map(has)).size > 1;
  const row = (label: string, cell: (p: Provider) => React.ReactNode) => <tr key={label}><th scope="row">{label}</th>{picks.map((p) => <td key={p.id}>{cell(p)}</td>)}</tr>;
  const yes = (v: boolean) => (v ? <span className="yes"><Glyph s="good" />Yes</span> : <span className="no">Not listed</span>);
  const group = (title: string, list: typeof facts) => list.length > 0 && <><tr className="t-group"><th colSpan={picks.length + 1} scope="colgroup">{title}</th></tr>{list.map(([label, has]) => row(label, (p) => yes(has(p))))}</>;

  return (
    <>
      {ordered.some((p) => p.affiliate) && <p className="note">Featured providers are shown first. Their links are affiliate links: we may earn a commission if you buy, at no extra cost to you.</p>}
      {!list.length ? empty : (
        <>
          <p className="note p-key">A tick means the provider lists servers there. A dash means it is not listed.</p>
          <div className="p-head" aria-hidden="true"><span>Provider</span><span>What it sells</span>{places.map(([r, name]) => <span key={r} className="p-place">{name}</span>)}<span /></div>
          <ul className="providers">
            {ordered.map((p) => (
              <li className="provider" key={p.id}>
                <div className="p-name">
                  <ProviderLogo id={p.id} name={p.name} />
                  <div>
                    <h3>{index.hosts.includes(p.id) ? <Link href={`/hosts/${p.id}`} prefetch={false}>{p.name}</Link> : p.name}</h3>
                    {p.affiliate && <span className="badge">Featured, affiliate link</span>}
                    <p>{p.line}</p>
                  </div>
                </div>
                <p className="p-types"><span className="sr-only">Sells: </span>{p.types.map((id) => typeById[id].short).join(", ")}</p>
                {places.map(([r, name]) => (
                  <span key={r} className={p.regions.includes(r) ? "p-place yes" : "p-place no"}>
                    {p.regions.includes(r) ? <><Glyph s="good" /><span className="sr-only">{name}</span></> : <><span aria-hidden="true" className="dash">-</span><span className="sr-only">{name}: not listed</span></>}
                  </span>
                ))}
                {/* The same facts as one line, where there is no room for columns. */}
                <p className="p-where">{where(p)}</p>
                <div className="p-act">
                  <label className="cmp"><input type="checkbox" checked={chosen.includes(p.id)} onChange={(e) => toggle(p.id, e.target.checked)} />Compare<span className="sr-only"> {p.name}</span></label>
                  <a className="btn light" href={p.url} target="_blank" rel={relFor(p)}>See plans<span className="sr-only"> at {p.name} (opens in a new tab)</span></a>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {chosen.length > 0 && (
        <div id="tray">
          <span role="status">{note || `Comparing ${picks.map((p) => p.name).join(", ")}`}</span>
          <span className="tray-act">
            <button type="button" className="btn" disabled={picks.length < 2} onClick={() => dialog.current?.showModal()}>{picks.length < 2 ? "Pick one more" : `Compare ${picks.length}`}</button>
            <button type="button" className="link" onClick={() => update([])}>Clear</button>
          </span>
        </div>
      )}
      <dialog ref={dialog} aria-label="Provider comparison">
        <div className="d-head"><h2>Side by side</h2><form method="dialog"><button className="btn light">Close</button></form></div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Comparison table">
          <table className="cmp-table">
            <thead><tr><td />{picks.map((p) => <th scope="col" key={p.id}><ProviderLogo id={p.id} name={p.name} />{p.name}</th>)}</tr></thead>
            <tbody>
              {row("See plans", (p) => <a href={p.url} target="_blank" rel={relFor(p)}>{p.name}{p.affiliate && " (affiliate link)"}</a>)}
              {picks.some((p) => index.hosts.includes(p.id)) && row("Prices and limits", (p) => index.hosts.includes(p.id) ? <Link href={`/hosts/${p.id}`} prefetch={false}>Read the profile</Link> : "Not checked yet")}
              {group("Where they differ", facts.filter(differs))}
              {group("The same for all", facts.filter((f) => !differs(f)))}
            </tbody>
          </table>
        </div>
      </dialog>
    </>
  );
}
