import PageHead from "@/components/PageHead";
import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import CheckLink from "@/components/CheckLink";
import ProviderList from "@/components/Providers";
import Rows, { type Row } from "@/components/Rows";
import { search } from "@/lib/search";
import { regions, types } from "@/lib/data";
import { cats } from "@/lib/catalog";

export const metadata = { title: "Search", robots: { index: false, follow: true } };

const FEW = 5;

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[]; all?: string }> }) {
  const params = await searchParams;
  const q = String((Array.isArray(params.q) ? params.q[0] : params.q) || "").trim().slice(0, 200);
  const r = q ? search(q) : null;
  const total = r ? r.providers.length + r.guides.length + r.tools.length + r.terms.length + r.types.length : 0;
  const understood = r ? [...r.types.map((t) => t.name), ...(r.region ? [`servers in ${regions[r.region]}`] : [])] : [];
  // Buying words, a hosting type or a place mean hosting first; anything else means tools first.
  const buying = !!r && r.providers.length > 0 && (r.buying || r.types.length > 0 || !!r.region || !r.tools.length);
  const links = (title: string, items: Row[]) => items.length > 0 && <section key={title}><h2>{title}</h2><Rows two items={items} /></section>;

  const hosting = r && r.providers.length > 0 && (
    <section key="hosting">
      <h2>Hosting</h2>
      {r.types.map((t) => <p key={t.id}><Link href={`/providers/${t.id}`}>{t.name}</Link>: {t.line} Good for: {t.for}.</p>)}
      <ProviderList list={params.all ? r.providers : [...r.providers].sort((a, b) => Number(!!b.affiliate) - Number(!!a.affiliate)).slice(0, FEW)} />
      {!params.all && r.providers.length > FEW && <p className="more"><Link className="btn light" href={`/search?q=${encodeURIComponent(q)}&all=1`} scroll={false}>Show all {r.providers.length} providers</Link></p>}
    </section>
  );
  const tools = r && links("Tools", r.tools.slice(0, 8).map((t) => ({ href: `/tools/${t.id}`, name: t.name, text: t.what })));

  return (
    <div data-clarity-mask="true">
      <PageHead art="seo" title={q ? <>Results for “{q}”</> : "Search"}><SearchBox big initial={q} /></PageHead>
      <div className="wrap page results">
      {q && <CheckLink value={q} />}
      {!r && <p>Type what you want to check, buy or understand, such as “SSL check”, “VPS in India” or “latency”.</p>}
      {understood.length > 0 && <p>Understood as: {understood.join(", ")}.</p>}
      {r && total > 0 && (
        <>
          {buying ? hosting : tools}
          {links("Guides", r.guides.slice(0, 8).map((g) => ({ href: `/guides/${g.id}`, name: g.title, text: g.summary })))}
          {r.terms.length > 0 && <section><h2>In plain words</h2><dl className="glossary">{r.terms.map(([term, def]) => <div key={term}><dt>{term}</dt><dd>{def}</dd></div>)}</dl></section>}
          {buying ? tools : hosting}
        </>
      )}
      {!total && (
        <>
          {q && <p>Nothing here matches that. Check the spelling, or browse:</p>}
          <section><h2>Tools by subject</h2><Rows two items={Object.entries(cats).map(([k, v]) => ({ href: `/tools#${k}`, name: v }))} /></section>
          <section><h2>Hosting by type</h2><Rows two items={types.map((t) => ({ href: `/providers/${t.id}`, name: t.name, text: t.line }))} /></section>
        </>
      )}
      </div>
    </div>
  );
}
