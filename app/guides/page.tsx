import Link from "next/link";
import { guides, glossary } from "@/lib/data";

export const metadata = {
  title: "Hosting and server guides",
  description: "Plain-English guides to hosting, VPS, domains, DNS, SSL, security and backups, plus a glossary.",
  alternates: { canonical: "/guides" },
};

export default function Page() {
  return (
    <div className="wrap page">
      <h1>Guides</h1>
      <p className="lede">Short, practical explanations for running things on the internet.</p>
      <ul className="links">{guides.map((g) => <li key={g.id}><Link href={`/guides/${g.id}`}><b>{g.title}</b><span>{g.summary}</span></Link></li>)}</ul>
      <h2 id="glossary">Glossary</h2>
      <dl className="glossary">{glossary.map(([term, def]) => <div key={term}><dt>{term}</dt><dd>{def}</dd></div>)}</dl>
    </div>
  );
}
