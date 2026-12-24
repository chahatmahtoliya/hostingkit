import PageHead from "@/components/PageHead";
import ToolIndex from "@/components/ToolIndex";
import { tools } from "@/lib/catalog";

export const metadata = {
  title: "Free website, domain and server tools",
  description: `${tools.length} free tools for domains, DNS, SSL, email, SEO and speed, each explained in plain words.`,
  alternates: { canonical: "/tools" },
};

export default function Page() {
  return (
    <>
      <PageHead art="dev" title="All tools" lede="Every tool says what it does, when to use it and how to read the answer." />
      <div className="wrap page"><ToolIndex /></div>
    </>
  );
}
