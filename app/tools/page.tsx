import ToolIndex from "@/components/ToolIndex";
import { tools } from "@/lib/catalog";

export const metadata = {
  title: "Free website, domain and server tools",
  description: `${tools.length} free tools for domains, DNS, SSL, email, SEO and speed, each explained in plain words.`,
  alternates: { canonical: "/tools" },
};

export default function Page() {
  return (
    <div className="wrap page">
      <h1>All tools</h1>
      <p className="lede">Every tool says what it does, when to use it and how to read the answer.</p>
      <ToolIndex />
    </div>
  );
}
