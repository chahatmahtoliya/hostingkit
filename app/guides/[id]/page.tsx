import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Byline from "@/components/Byline";
import GuideCheck from "@/components/GuideCheck";
import ScrollIndex from "@/components/kokonutui/scroll-index";
import Rows from "@/components/Rows";
import { Contents, Faq, Inline, JsonLd, Sections, Sources } from "@/components/Prose";
import { articleLd, crumbLd, guideById, guides, hostById, longDate, pageTitle } from "@/lib/guides";
import { providers } from "@/lib/data";
import { guideChecks } from "@/lib/reading";
import { topics } from "@/lib/topics";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ id: g.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = guideById((await params).id);
  if (!g) return {};
  const url = `/guides/${g.id}`;
  return { title: pageTitle(g.seoTitle), description: g.description, alternates: { canonical: url }, openGraph: { type: "article", url, title: g.seoTitle, description: g.description, modifiedTime: g.updated } };
}

export default async function Page({ params }: Props) {
  const g = guideById((await params).id);
  if (!g) notFound();
  const topic = topics.find((t) => t.id === g.topic)!;
  const picked = g.related.map(guideById).filter((x) => !!x);
  const more = [...picked, ...guides.filter((x) => x.topic === g.topic && x.id !== g.id && !picked.includes(x))].slice(0, 6);
  const path = `/guides/${g.id}`;
  // The checker replaces the guide's own note about the same tool, so it isn't said twice.
  const check = guideChecks[g.id];
  const sections = g.sections.map((s) => ({ ...s, body: s.body.filter((b) => !(typeof b === "object" && "tool" in b && b.tool === check.tool)) }));
  return (
    <div className="wrap page reading">
      <ScrollIndex scroller="window" selector=".article h2">
      <article>
        <div className="article">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/guides">All guides</Link> / <Link href={`/guides#${topic.id}`}>{topic.name}</Link></nav>
        <h1>{g.title}</h1>
        <Byline label="Updated" date={longDate(g.updated)} />
        <div className="short-answer"><p><Inline text={g.answer} /></p><a className="btn" href="#check">{check.title}</a></div>
        <Contents fold sections={g.sections} faq={g.faq.length > 0} />
        <Sections sections={sections.slice(0, check.after)} />
        </div>
        <GuideCheck check={check} tools={g.tools} />
        <div className="article">
        <Sections sections={sections.slice(check.after)} />
        <Faq items={g.faq} />
        <Sources items={g.sources} checked={longDate(g.updated)} />
        </div>
      </article>
      </ScrollIndex>
      <aside className="rail">
        <Contents sections={g.sections} faq={g.faq.length > 0} />
        {g.hosts && g.hosts.some((id) => hostById(id)) && <><h2>Hosts in this guide</h2><p>{g.hosts.filter((id) => hostById(id)).map((id, i) => <span key={id}>{i > 0 && ", "}<Link href={`/hosts/${id}`} prefetch={false}>{providers.find((p) => p.id === id)!.name}</Link></span>)}</p></>}
        {more.length > 0 && <><h2>Read next</h2><Rows items={more.map((x) => ({ href: `/guides/${x.id}`, name: x.title }))} /></>}
      </aside>
      <JsonLd data={articleLd(path, g.title, g.description, g.updated)} />
      <JsonLd data={crumbLd([["Guides", "/guides"], [g.title, path]])} />
    </div>
  );
}
