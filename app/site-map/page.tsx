import Link from "next/link";
import PageHead from "@/components/PageHead";
import { providers, types } from "@/lib/data";
import { cats, tools } from "@/lib/catalog";
import { guides, hosts } from "@/lib/guides";
import { topics } from "@/lib/topics";
import { aboutPages } from "@/lib/author";

export const metadata = {
  title: "Site map: every page in one list",
  description: "Every page on the site in one list: hosting guides by topic, free domain, DNS, email and website tools by subject, and hosting providers by type.",
  alternates: { canonical: "/site-map" },
};

type Item = [href: string, name: string];

function Group({ name, items }: { name: string; items: Item[] }) {
  return (
    <div className="map-group">
      <h3>{name}</h3>
      <ul>{items.map(([href, label]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul>
    </div>
  );
}

export default function Page() {
  return (
    <>
      <PageHead art="seo" title="Site map" lede={`Every page in one list: ${guides.length} guides, ${tools.length} tools and ${types.length} kinds of hosting.`} />
      <div className="wrap page">
        <nav className="tabs" aria-label="Sections"><a href="#guides">Guides</a><a href="#hosting">Hosting</a><a href="#tools">Tools</a><a href="#about">About</a></nav>
        <section id="guides" className="group">
          <h2><Link href="/guides">Guides</Link></h2>
          <div className="map-cols">
            {topics.map((t) => ({ ...t, list: guides.filter((g) => g.topic === t.id) })).filter((t) => t.list.length).map((t) => (
              <Group key={t.id} name={t.name} items={t.list.map((g) => [`/guides/${g.id}`, g.title])} />
            ))}
          </div>
        </section>
        <section id="hosting" className="group">
          <h2><Link href="/providers">Hosting</Link></h2>
          <div className="map-cols">
            <Group name="Providers by type" items={types.map((t) => [`/providers/${t.id}`, t.name])} />
            {hosts.length > 0 && <Group name="Host profiles" items={hosts.map((h) => [`/hosts/${h.id}`, providers.find((p) => p.id === h.id)?.name || h.id])} />}
          </div>
        </section>
        <section id="tools" className="group">
          <h2><Link href="/tools">Tools</Link></h2>
          <div className="map-cols">
            {Object.entries(cats).map(([id, name]) => (
              <Group key={id} name={name} items={tools.filter((t) => t.cat === id).map((t) => [`/tools/${t.id}`, t.name])} />
            ))}
          </div>
        </section>
        <section id="about" className="group">
          <h2>About</h2>
          <div className="map-cols"><Group name="About this site" items={aboutPages} /></div>
        </section>
      </div>
    </>
  );
}
