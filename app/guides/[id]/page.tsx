import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ id: g.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const g = guides.find((x) => x.id === id);
  return g ? { title: g.title, description: g.summary, alternates: { canonical: `/guides/${g.id}` } } : {};
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const g = guides.find((x) => x.id === id);
  if (!g) notFound();
  return (
    <div className="wrap page reading">
      <article className="article">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/guides">All guides</Link></nav>
        <h1>{g.title}</h1>
        <p className="lede">{g.summary}</p>
        {g.body.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}
      </article>
      <aside>
        <h2>Read next</h2>
        <ul className="links">{guides.filter((x) => x.id !== g.id).slice(0, 5).map((x) => <li key={x.id}><Link href={`/guides/${x.id}`}><b>{x.title}</b></Link></li>)}</ul>
      </aside>
    </div>
  );
}
