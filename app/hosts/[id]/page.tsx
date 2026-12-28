import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Byline from "@/components/Byline";
import ProviderLogo from "@/components/ProviderLogo";
import Rows from "@/components/Rows";
import { Contents, DataTable, Faq, Inline, JsonLd, Sections, Sources } from "@/components/Prose";
import { articleLd, crumbLd, guideById, guides, hostById, hosts, longDate, pageTitle } from "@/lib/guides";
import { providers, types } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => hosts.map((h) => ({ id: h.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = hostById((await params).id);
  if (!h) return {};
  const url = `/hosts/${h.id}`;
  return { title: pageTitle(h.seoTitle), description: h.description, alternates: { canonical: url }, openGraph: { type: "article", url, title: h.seoTitle, description: h.description, modifiedTime: h.checked } };
}

const nameOf = (id: string) => providers.find((p) => p.id === id)!.name;

export default async function Page({ params }: Props) {
  const h = hostById((await params).id);
  if (!h) notFound();
  const p = providers.find((x) => x.id === h.id)!;
  const path = `/hosts/${h.id}`;
  const compare = guides.filter((g) => g.topic === "compare" && g.hosts?.includes(h.id));
  const read = h.related.map(guideById).filter((g) => !!g && !compare.includes(g)).map((g) => g!);
  const limits = h.prices.some((x) => x.includes);
  const contents = [...(h.prices.length ? [{ h: "Prices" }] : []), { h: "Facts" }, ...h.sections];
  return (
    <div className="wrap page reading">
      <article className="article">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/providers">Hosting</Link> / {p.name}</nav>
        <ProviderLogo id={p.id} name={p.name} />
        <h1>{p.name}: prices, limits and what to check first</h1>
        <Byline label="Facts checked" date={longDate(h.checked)} />
        <p className="short-answer"><Inline text={h.verdict} /></p>
        <Contents fold sections={contents} faq={h.faq.length > 0} />
        <div className="fit">
          <div><h2>A good fit for</h2><ul>{h.goodFor.map((x) => <li key={x}><Inline text={x} /></li>)}</ul></div>
          <div><h2>Look elsewhere if</h2><ul>{h.notFor.map((x) => <li key={x}><Inline text={x} /></li>)}</ul></div>
        </div>
        {h.prices.length > 0 && (
          <section id="prices">
            <h2>What you pay first, and what it becomes</h2>
            <DataTable stack head={["Plan", "First price", "Renews at", "Term", ...(limits ? ["Limits"] : [])]} rows={h.prices.map((x) => [x.plan, x.intro, x.renews, x.term, ...(limits ? [x.includes || ""] : [])])} />
            <p className="note"><Inline text={h.priceNote} /></p>
          </section>
        )}
        <section id="facts">
          <h2>The terms that matter</h2>
          <dl className="pairs">{h.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd><Inline text={f.value} />{f.url && <> <a href={f.url} target="_blank" rel="noopener">Source<span className="sr-only"> for {f.label}</span></a></>}</dd></div>)}</dl>
        </section>
        <Sections sections={h.sections} />
        <Faq items={h.faq} />
        <Sources items={h.sources} checked={longDate(h.checked)} />
      </article>
      <aside className="rail">
        <div className="start">
          <h2>{p.name}</h2>
          <p>{p.line}</p>
          <a className="btn" href={p.url} target="_blank" rel={p.affiliate ? "sponsored nofollow noopener" : "noopener nofollow"}>See current plans<span className="sr-only"> at {p.name} (opens in a new tab)</span></a>
          {p.affiliate && <p className="note">Affiliate link: we may earn a commission if you buy, at no extra cost to you. It does not change what this page says.</p>}
          <p className="note">Sells: {p.types.map((id, i) => <span key={id}>{i > 0 && ", "}<Link href={`/providers/${id}`}>{types.find((t) => t.id === id)!.short}</Link></span>)}</p>
        </div>
        <Contents sections={contents} faq={h.faq.length > 0} />
        {h.alternatives.some((a) => hostById(a.id)) && <><h2>Consider instead</h2><Rows items={h.alternatives.filter((a) => hostById(a.id)).map((a) => ({ href: `/hosts/${a.id}`, name: nameOf(a.id), text: a.why }))} /></>}
        {compare.length > 0 && <><h2>Compared</h2><Rows items={compare.map((g) => ({ href: `/guides/${g.id}`, name: g.title }))} /></>}
        {read.length > 0 && <><h2>Read before you buy</h2><Rows items={read.map((g) => ({ href: `/guides/${g.id}`, name: g.title }))} /></>}
      </aside>
      <JsonLd data={articleLd(path, `${p.name}: prices, limits and what to check first`, h.description, h.checked)} />
      <JsonLd data={crumbLd([["Providers", "/providers"], [p.name, path]])} />
    </div>
  );
}
