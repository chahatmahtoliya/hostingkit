import Link from "next/link";
import PageHead from "@/components/PageHead";
import { JsonLd } from "@/components/Prose";
import { author, authorLd, contactEmail } from "@/lib/author";
import { tools } from "@/lib/catalog";
import { providers } from "@/lib/data";
import { guides } from "@/lib/guides";
import { siteUrl } from "@/lib/site";

export const metadata = {
  title: "About HostingKit and its author",
  description: "Who writes HostingKit, what the site does and doesn't do, how it earns money, and how to report a mistake in a guide, a price or a tool.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return (
    <>
      <PageHead art="writing" title="About HostingKit" lede="Free website checks and plain answers about hosting, domains, email and servers." />
      <div className="wrap page narrow article">
        <section id="author">
          <h2>{author.name}, author</h2>
          <p>{author.name} is the named author of the guides on HostingKit. Questions and corrections about any of them go to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>, and the <Link href="/contact">contact page</Link> says what to include.</p>
        </section>
        <section>
          <h2>What is here</h2>
          <ul>
            <li><Link href="/guides">{guides.length} guides</Link>, each answering one question first, then showing how to check and fix it.</li>
            <li><Link href="/tools">{tools.length} free tools</Link> for domains, DNS, SSL, email, speed and more. No account needed.</li>
            <li><Link href="/providers">{providers.length} hosting providers</Link>, listed by type and server location.</li>
          </ul>
        </section>
        <section>
          <h2>What we don&apos;t do</h2>
          <p>We don&apos;t sell hosting. We don&apos;t run speed or uptime tests on hosts, so you won&apos;t find our own scores or star ratings. The guides work from published prices, terms and documentation, and link to them. The details are in <Link href="/how-we-check">how we check facts</Link>.</p>
        </section>
        <section>
          <h2>How the site earns money</h2>
          <p>{providers.filter((p) => p.affiliate).map((p) => p.name).join(", ")} is an affiliate partner. If you buy through a link marked as an affiliate link, we may earn a commission at no extra cost to you. Partners are shown first in the provider list, with a label. Where another host fits better, the guides say so, as in <Link href="/guides/best-web-hosting">best web hosting for each situation</Link>.</p>
        </section>
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", url: `${siteUrl}/about`, name: "About HostingKit", mainEntity: authorLd }} />
    </>
  );
}
