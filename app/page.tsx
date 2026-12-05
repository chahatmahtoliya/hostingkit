import Link from "next/link";
import CheckAnything from "@/components/CheckAnything";
import Finder from "@/components/Finder";
import Icon from "@/components/Icon";
import { types, providers, guides } from "@/lib/data";
import { tools, toolById, cats } from "@/lib/catalog";

export const metadata = { alternates: { canonical: "/" } };

const QUICK = ["site-doctor", "error-explainer", "domain-availability", "website-down", "ssl-check", "dns-lookup", "whois", "my-ip", "page-speed", "port-check", "spf", "redirects", "json", "password-strength"];

export default function Home() {
  return (
    <div className="home">
      <div className="home-main">
        <CheckAnything
          links={<>
            <Link href="/tools">See all {tools.length} tools</Link>
            <Link href="/providers">Compare {providers.length} hosting providers</Link>
          </>}
        >
          <h1>Check your website before your visitors do.</h1>
          <p>Domains, servers, email and hosting, explained in plain words. Free, with no sign-up.</p>
        </CheckAnything>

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
          <Link className="btn" href="/guides/start-here">Read the first guide</Link>
        </div>
        <h2>Guides</h2>
        <ul className="stack">{guides.slice(1, 8).map((g) => <li key={g.id}><Link href={`/guides/${g.id}`}><b>{g.title}</b><span>{g.summary}</span></Link></li>)}</ul>
        <p><Link href="/guides">All guides and glossary</Link></p>
      </aside>
    </div>
  );
}
