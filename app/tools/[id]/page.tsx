import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToolRunner from "@/components/ToolRunner";
import { why } from "@/lib/why";
import { tools, toolById, cats } from "@/lib/catalog";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => tools.map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = toolById(id);
  return t ? { title: t.name, description: `${t.what} ${t.when}`, alternates: { canonical: `/tools/${t.id}` } } : {};
}

const GUIDE_LINKS: Record<string, [string, string][]> = {
  backlinks: [["Google Search Console (your own site)", "https://search.google.com/search-console"], ["Bing Webmaster Tools", "https://www.bing.com/webmasters"], ["Ahrefs free backlink checker", "https://ahrefs.com/backlink-checker"]],
};

export default async function Page({ params }: Props) {
  const t = toolById((await params).id);
  if (!t) notFound();
  const more = tools.filter((x) => x.cat === t.cat && x.id !== t.id).slice(0, 8);
  return (
    <div className="wrap page reading">
      <div className="tool-main">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/tools">All tools</Link> / <Link href={`/tools#${t.cat}`}>{cats[t.cat]}</Link></nav>
        <h1>{t.name}</h1>
        <p className="lede">{t.what}</p>
        <div className="why"><h2>Why this matters</h2><p>{why[t.id]}</p></div>
        {t.run !== "guide" && <ToolRunner id={t.id} key={t.id} />}
        {GUIDE_LINKS[t.id] && <ul className="items">{GUIDE_LINKS[t.id].map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>}
        <section className="explain">
          <h2>In plain words</h2>
          <h3>When would I use this?</h3>
          <p>{t.when}</p>
          <h3>{t.run === "guide" ? "What you should know" : "How do I read the result?"}</h3>
          <p>{t.read}</p>
          <p><Link href="/guides/start-here">New to websites and servers? Start here</Link></p>
        </section>
      </div>
      <aside>
        <h2>Related tools</h2>
        <ul className="links">{more.map((x) => <li key={x.id}><Link href={`/tools/${x.id}`} prefetch={false}><b>{x.name}</b></Link></li>)}</ul>
      </aside>
    </div>
  );
}
