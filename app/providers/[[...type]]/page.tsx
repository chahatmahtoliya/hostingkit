import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProviderDirectory from "@/components/ProviderDirectory";
import { types } from "@/lib/data";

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
  return (
    <div className="wrap page">
      <h1>{t ? `${t.name} providers` : "Hosting providers"}</h1>
      <p className="lede">{t ? `${t.line} Good for: ${t.for}.` : "Filter by what you need and where your visitors are. Featured partners come first and are labelled; the rest are listed A to Z."}</p>
      <ProviderDirectory type={id} key={id} />
    </div>
  );
}
