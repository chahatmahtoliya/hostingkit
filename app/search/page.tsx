import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import ProviderList from "@/components/Providers";
import { search } from "@/lib/search";
import { regions, types } from "@/lib/data";

export const metadata = { title: "Search", robots: { index: false, follow: true } };

function Links({ title, items }: { title: string; items: [string, string, string][] }) {
  if (!items.length) return null;
  return <section><h2>{title}</h2><ul className="links">{items.map(([name, summary, href]) => <li key={href}><Link href={href} prefetch={false}><b>{name}</b><span>{summary}</span></Link></li>)}</ul></section>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = String((Array.isArray(raw) ? raw[0] : raw) || "").trim().slice(0, 200);
  const r = q ? search(q) : null;
  const total = r ? r.providers.length + r.guides.length + r.tools.length + r.terms.length + r.types.length : 0;
  const understood = r ? [...r.types.map((t) => t.short), ...(r.region ? [`Location: ${regions[r.region]}`] : [])] : [];
  const providers = r && r.providers.length > 0;
  const side = r && r.types.length + r.terms.length + r.guides.length + r.tools.length > 0;

  return (
    <div data-clarity-mask="true" className="wrap page">
      <div className="results-top"><SearchBox big initial={q} /></div>
      {!r ? (<><h1>Search the hub</h1><p>Type what you want to check, buy or understand, such as “SSL check”, “VPS in India” or “what is DNS”.</p></>)
        : !total ? (<><h1>No results for “{q}”</h1><p>Check the spelling, or try a hosting type:</p><div className="chips">{types.map((t) => <Link key={t.id} href={`/providers/${t.id}`}>{t.short}</Link>)}</div></>)
        : (<>
          <h1>Results for “{q}”</h1>
          {understood.length > 0 && <p className="understood">Showing {understood.map((u) => <b key={u}>{u}</b>)}</p>}
          <div className={`split${providers && side ? "" : " one"}`}>
            {providers && <section><h2>{r.buying ? "Where to buy" : "Providers"} <small>{r.providers.length}</small></h2><ProviderList list={r.providers} /></section>}
            {side && (
              <div className="side">
                <Links title="Tools" items={r.tools.slice(0, 6).map((t) => [t.name, t.what, `/tools/${t.id}`])} />
                {(r.types.length > 0 || r.terms.length > 0) && (
                  <ul className="answers">
                    {r.types.map((t) => <li key={t.id} className="answer" style={{ "--c": t.color } as React.CSSProperties}><h3>{t.name}</h3><p>{t.line} Good for: {t.for}.</p><Link href={`/providers/${t.id}`}>Browse {t.short} providers</Link></li>)}
                    {r.terms.map(([term, def]) => <li key={term} className="answer"><h3>{term}</h3><p>{def}</p></li>)}
                  </ul>
                )}
                <Links title="Guides" items={r.guides.slice(0, 4).map((g) => [g.title, g.summary, `/guides/${g.id}`])} />
              </div>
            )}
          </div>
        </>)}
    </div>
  );
}
