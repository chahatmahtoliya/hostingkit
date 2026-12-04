import Link from "next/link";
import CheckAnything from "@/components/CheckAnything";
import Finder from "@/components/Finder";
import Icon from "@/components/Icon";
import { brand, types, providers, guides } from "@/lib/data";
import { tools, toolById, cats } from "@/lib/catalog";

export const metadata = { alternates: { canonical: "/" } };

const QUICK = ["site-doctor", "error-explainer", "domain-availability", "website-down", "ssl-check", "dns-lookup", "whois", "my-ip", "page-speed", "port-check", "spf", "redirects", "json", "password-strength"];

export default function Home() {
  return (
    <div className="home">
      <div className="home-main">
        <p className="kicker">{brand}: free, no sign-up</p>
        <h1>Everything for your website. <span className="mark">Servers too.</span></h1>
        <p className="intro">Check a domain, test a server, find hosting and learn what the words mean. <b>No technical background needed.</b></p>
        <div className="actions">
          <Link className="btn yellow" href="/tools">See all {tools.length} tools</Link>
          <Link className="btn light" href="/providers">Find hosting</Link>
        </div>
        <CheckAnything />
        <dl className="stats">
          <div><dt>Tools</dt><dd>{tools.length}</dd></div>
          <div><dt>Categories</dt><dd>{Object.keys(cats).length}</dd></div>
          <div><dt>Providers</dt><dd>{providers.length}</dd></div>
        </dl>

        <section className="block">
          <h2>Quick checks</h2>
          <ul className="tool-grid">
            {QUICK.map((id) => { const t = toolById(id)!; return <li key={id}><Link href={`/tools/${id}`} prefetch={false}><span className={`swatch c-${t.cat}`}><Icon name={t.cat} /></span><b>{t.name}</b></Link></li>; })}
          </ul>
        </section>

        <section className="block">
          <h2>Pick your kind of hosting</h2>
          <p>The first ones do more for you. The later ones leave more for you to run.</p>
          <ol className="kinds">
            {types.map((t) => (
              <li key={t.id} style={{ "--c": t.color } as React.CSSProperties}>
                <Link href={`/providers/${t.id}`}>
                  <b>{t.name}</b><span>{t.line}</span>
                  <small><em>{t.control}</em>{providers.filter((p) => p.types.includes(t.id)).length} providers</small>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="block">
          <h2>Not sure? Tell us what you&apos;re building</h2>
          <Finder />
        </section>
      </div>

      <aside className="home-side">
        <div className="start">
          <h2>New to all this?</h2>
          <p>Domains, hosting and servers explained from the beginning.</p>
          <Link className="btn dark" href="/guides/start-here">Read the first guide</Link>
        </div>
        <h2>Guides</h2>
        <ul className="stack">{guides.slice(1, 8).map((g) => <li key={g.id}><Link href={`/guides/${g.id}`}><b>{g.title}</b><span>{g.summary}</span></Link></li>)}</ul>
        <p><Link href="/guides">All guides and glossary</Link></p>
      </aside>
    </div>
  );
}
