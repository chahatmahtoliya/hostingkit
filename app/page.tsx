import Link from "next/link";
import CheckAnything from "@/components/CheckAnything";
import { Mark, MarkerText } from "@/components/kokonutui/marker-text";
import Finder from "@/components/Finder";
import CardArt, { TONE } from "@/components/CardArt";
import Cards from "@/components/Cards";
import Rows from "@/components/Rows";
import { providers, types } from "@/lib/data";
import { guideById, guides } from "@/lib/guides";
import { cats, tools, toolById } from "@/lib/catalog";

export const metadata = { alternates: { canonical: "/" } };

// What people arrive with, and the tool that answers it.
const START = [
  ["My website won't open", "site-doctor"],
  ["I see an error message or code", "error-explainer"],
  ["The browser says my site is not secure", "ssl-check"],
  ["My email goes to spam or never arrives", "deliverability"],
  ["Is the domain name I want still free?", "domain-availability"],
  ["What will hosting cost after the first year?", "hosting-true-cost"],
  ["How much memory does my server need?", "vps-size-calculator"],
  ["I am moving to a new host", "dns-cutover-planner"],
];
// One card per tool subject: what it is for, and the tools to show first.
const CARDS: Record<string, [string, string[]]> = {
  domain: ["Look up, check and look after a domain name.", ["domain-availability", "dns-lookup", "whois", "domain-expiry"]],
  network: ["See whether a server answers, and who runs it.", ["website-down", "my-ip", "port-check", "hosting-checker"]],
  web: ["Find out what your site sends back to a visitor.", ["site-doctor", "status-code", "redirects", "response-time"]],
  security: ["Certificates, passwords and safer settings.", ["ssl-check", "password-generator", "security-headers", "blacklist"]],
  email: ["Get your email delivered, not marked as spam.", ["deliverability", "spf", "dkim", "email-validator"]],
  seo: ["Help search engines read and show your pages.", ["seo-audit", "meta-tags", "serp-preview", "sitemap-generator"]],
  social: ["Fit posts, links and images to each network.", ["post-length", "whatsapp-link-generator", "hashtag-cleaner", "social-image-sizes"]],
  perf: ["Measure speed and see what a site is built with.", ["page-speed", "page-size", "tech-stack", "screenshot"]],
  dev: ["Format, convert and generate code and config.", ["json", "error-explainer", "regex", "base64"]],
  writing: ["Count, clean, compare and check your text.", ["word-count", "grammar", "readability", "case-converter"]],
  calc: ["Work out server sizes, costs, tax and time.", ["hosting-true-cost", "vps-size-calculator", "gst-calculator", "percentage-calculator"]],
};
const BROKEN = ["502-bad-gateway", "500-internal-server-error", "error-establishing-database-connection", "dns-probe-finished-nxdomain", "too-many-redirects", "ssl-certificate-errors", "email-going-to-spam", "hosting-account-suspended"];
const BUYING = ["hosting-renewal-prices", "website-cost-india", "hostinger-vs-bluehost", "vps-in-india", "unlimited-hosting-limits", "hosting-refund-policy"];
const pick = (ids: string[]) => ids.map(guideById).filter((g) => !!g).map((g) => ({ href: `/guides/${g.id}`, name: g.title, text: g.description }));

function Head({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return <div className="sec-head"><div><h2>{title}</h2><p>{text}</p></div>{href && <Link className="btn light" href={href}>{action}</Link>}</div>;
}

// The heading's link covers the card; the links below it sit on top.
function Card({ n, icon, href, name, count, line, links }: { n: number; icon: string; href: string; name: string; count: string; line: string; links: string[][] }) {
  return (
    <li className={`card ${TONE[icon]}`} style={{ "--n": n } as React.CSSProperties}>
      <CardArt name={icon} />
      <h3><Link href={href}>{name}</Link></h3>
      <span className="card-count">{count}</span>
      <p>{line}</p>
      <ul>{links.map(([to, label]) => <li key={to}><Link href={to} prefetch={false}>{label}</Link></li>)}</ul>
    </li>
  );
}

export default function Home() {
  const broken = pick(BROKEN).slice(0, 4), buying = pick(BUYING);
  return (
    <div className="home">
      <CheckAnything>
        <MarkerText as="h1">Check your website <Mark type="underline" color="var(--gold)" strokeWidth={4}>before your visitors do.</Mark></MarkerText>
        <p className="lede">Domains, servers, email and hosting, explained in plain words. Free, no account needed.</p>
      </CheckAnything>

      <section className="band">
        <div className="wrap">
          <Head title="What do you need to find out?" text="Pick the problem you have. Each one opens the tool that answers it." />
          <Rows two items={START.map(([name, id]) => ({ href: `/tools/${id}`, name, text: toolById(id)!.name, icon: toolById(id)!.cat }))} />
        </div>
      </section>

      {broken.length > 0 && <section className="band"><div className="wrap"><Head title="Fix an error" text="Each page starts with how to tell the cause." href="/guides" action="See all guides" /><Rows two items={broken} /></div></section>}

      <section className="band tinted">
        <div className="wrap">
          <Head title="Tools by subject" text={`${tools.length} free tools. No account needed.`} href="/tools" action="Browse all tools" />
          <Cards>
            {Object.entries(cats).map(([k, name], n) => {
              const [line, first] = CARDS[k];
              return <Card key={k} n={n} icon={k} href={`/tools#${k}`} name={name} count={`${tools.filter((t) => t.cat === k).length} tools`} line={line} links={first.map((id) => [`/tools/${id}`, toolById(id)!.name])} />;
            })}
            <Card n={11} icon="providers" href="/providers" name="Hosting providers" count={`${providers.length} hosts`} line="Compare hosts by type and server location." links={["shared", "wordpress", "vps", "cloud"].map((id) => [`/providers/${id}`, types.find((t) => t.id === id)!.name])} />
          </Cards>
        </div>
      </section>

      <section className="band" id="choose">
        <div className="wrap">
          <Head title="Choose your hosting" text="Start with how much of the server you want to run yourself." href="/providers" action={`Compare ${providers.length} providers`} />
          <Finder />
        </div>
      </section>

      {buying.length > 0 && <section className="wrap block"><h2>Before you pay for hosting</h2><p>The first price is rarely the real one. These show renewals, limits and refund rules, with sources.</p><Rows two items={buying} /></section>}

      {guides.length > 0 && <p className="wrap block"><Link href="/guides">All {guides.length} guides and the glossary</Link></p>}
    </div>
  );
}
