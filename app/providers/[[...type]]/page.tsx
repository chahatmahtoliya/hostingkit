import PageHead from "@/components/PageHead";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProviderDirectory from "@/components/ProviderDirectory";
import Rows from "@/components/Rows";
import { types } from "@/lib/data";
import { guideById } from "@/lib/guides";

// What to read before choosing each kind of hosting.
const READ: Record<string, string[]> = {
  "": ["hosting-types", "hosting-renewal-prices", "hosting-refund-policy", "unlimited-hosting-limits", "website-cost-india", "shared-vs-vps"],
  domain: ["domain-renewal-cost", "in-vs-com-domain", "connect-domain-to-hosting", "transfer-domain"],
  static: ["free-hosting", "vercel-vs-netlify-vs-cloudflare", "react-404-on-refresh", "deploy-nextjs"],
  shared: ["best-web-hosting", "hosting-renewal-prices", "unlimited-hosting-limits", "hostinger-vs-bluehost", "hostinger-vs-siteground", "hosting-refund-policy", "shared-vs-vps"],
  wordpress: ["wordpress-hosting", "woocommerce-hosting", "kinsta-vs-wp-engine", "slow-website"],
  platform: ["free-backend-hosting", "deploy-nextjs", "deploy-python-django", "vercel-bill"],
  vps: ["choose-a-vps", "vps-in-india", "hetzner-vs-digitalocean", "contabo-vs-hetzner", "secure-linux-server", "vps-control-panel"],
  cloud: ["digitalocean-vs-vultr-vs-linode", "vps-in-india", "smtp-port-25-blocked", "hosting-for-traffic"],
  dedicated: ["dedicated-hosting", "hosting-for-traffic", "shared-vs-vps", "secure-linux-server"],
  colocation: ["hosting-types", "uptime"],
};

type Props = { params: Promise<{ type?: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => [{ type: [] }, ...types.map((t) => ({ type: [t.id] }))];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).type?.[0];
  const t = types.find((x) => x.id === id);
  return {
    title: t ? `${t.name} providers` : "Hosting providers",
    description: t ? `${t.name} providers compared by server location. ${t.line}` : "Filter and compare hosting, server and domain providers by type and location.",
    alternates: { canonical: t ? `/providers/${t.id}` : "/providers" },
  };
}

export default async function Page({ params }: Props) {
  const id = (await params).type?.[0] || "";
  const t = types.find((x) => x.id === id);
  if (id && !t) notFound();
  const read = READ[id].map(guideById).filter((g) => !!g).slice(0, 4).map((g) => ({ href: `/guides/${g.id}`, name: g.title, text: g.description }));
  return (
    <>
      <PageHead art={id === "domain" ? "domain" : "providers"} title={t ? `${t.name} providers` : "Hosting providers"} lede={t ? `${t.line} Good for: ${t.for}.` : "Filter by what you need and where your visitors are. The list is A to Z after featured partners, which are labelled."} />
      <div className="wrap page">
      <ProviderDirectory type={id} key={id} />
      {read.length > 0 && <section className="group"><h2>Read before you buy</h2><Rows two items={read} /></section>}
      </div>
    </>
  );
}
