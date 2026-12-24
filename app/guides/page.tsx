import PageHead from "@/components/PageHead";
import Glossary from "@/components/Glossary";
import Rows from "@/components/Rows";
import { guides } from "@/lib/guides";
import { topics } from "@/lib/topics";

// Until the first guide is published, this page is the glossary.
export const metadata = {
  ...(guides.length
    ? { title: "Hosting, domain and server guides", description: "Answers to real hosting questions: renewal prices, website errors, domains, email, VPS setup, WordPress repair and app deployment, with sources." }
    : { title: "Hosting and domain words, explained", description: "A plain-language glossary of hosting, domain, DNS, email and server words for people buying hosting or running a website." }),
  alternates: { canonical: "/guides" },
};

export default function Page() {
  if (!guides.length) return (
    <>
      <PageHead art="writing" title="Hosting words, explained" lede="The words hosts and registrars use, in plain language." />
      <div className="wrap page"><Glossary /></div>
    </>
  );
  const shown = topics.map((t) => ({ ...t, list: guides.filter((g) => g.topic === t.id) })).filter((t) => t.list.length);
  return (
    <>
      <PageHead art="writing" title="Guides" lede="Each one answers a single question first, then shows how to check and fix it. Prices and limits link to where they came from." />
      <div className="wrap page">
      <nav className="tabs" aria-label="Topics">{shown.map((t) => <a key={t.id} href={`#${t.id}`}>{t.name}</a>)}<a href="#glossary">Glossary</a></nav>
      {shown.map((t) => (
        <section key={t.id} id={t.id} className="group">
          <h2>{t.name}</h2>
          <p>{t.line}</p>
          <Rows two items={t.list.map((g) => ({ href: `/guides/${g.id}`, name: g.title, text: g.description }))} />
        </section>
      ))}
      <section id="glossary" className="group"><h2>Glossary</h2><Glossary /></section>
      </div>
    </>
  );
}
