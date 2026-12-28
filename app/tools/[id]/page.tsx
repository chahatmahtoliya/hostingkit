import PageHead from "@/components/PageHead";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Rows from "@/components/Rows";
import ToolRunner from "@/components/ToolRunner";
import { why } from "@/lib/why";
import { tools, toolById, cats } from "@/lib/catalog";
import { crumbLd, guideById, guides } from "@/lib/guides";
import { JsonLd } from "@/components/Prose";
import { toolGuides } from "@/lib/reading";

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
  // The next six in the subject, going round to the start, so every tool is linked from others.
  const group = tools.filter((x) => x.cat === t.cat), at = group.indexOf(t);
  const more = [...group.slice(at + 1), ...group.slice(0, at)].slice(0, 6);
  const help = guides.filter((g) => g.tools.includes(t.id) || toolGuides[t.id]?.includes(g.id) || g.sections.some((s) => s.body.some((b) => typeof b === "object" && "tool" in b && b.tool === t.id))).slice(0, 6);
  return (
    <>
      <PageHead art={t.cat} title={t.name} lede={t.what} before={<nav className="crumbs" aria-label="Breadcrumb"><Link href="/tools">All tools</Link> / <Link href={`/tools#${t.cat}`}>{cats[t.cat]}</Link></nav>} />
      <div className="wrap page reading">
      <div className="tool-main">
        {t.run !== "guide" && <ToolRunner id={t.id} key={t.id} />}
        {GUIDE_LINKS[t.id] && <ul className="items">{GUIDE_LINKS[t.id].map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul>}
        <div className="explain">
          <section><h2>{t.run === "guide" ? "What you should know" : "How to read the result"}</h2><p>{t.read}</p></section>
          <section><h2>When to use it</h2><p>{t.when}</p></section>
          <section><h2>Why it matters</h2><p>{why[t.id]}</p></section>
        </div>
        {guideById("start-here") && <p><Link href="/guides/start-here">New to websites and servers? Start here</Link></p>}
        {help.length > 0 && <section className="group"><h2>Fix what you find</h2><Rows items={help.map((g) => ({ href: `/guides/${g.id}`, name: g.title, text: g.description }))} /></section>}
      </div>
      <aside className="rail">
        <h2>Related tools</h2>
        <Rows items={more.map((x) => ({ href: `/tools/${x.id}`, name: x.name }))} />
      </aside>
      </div>
      <JsonLd data={crumbLd([["Tools", "/tools"], [t.name, `/tools/${t.id}`]])} />
    </>
  );
}
