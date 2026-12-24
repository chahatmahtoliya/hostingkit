import PageHead from "@/components/PageHead";
import SearchBox from "@/components/SearchBox";
import Rows from "@/components/Rows";

export default function NotFound() {
  return (
    <>
      <PageHead art="lost" title="We couldn&apos;t find that page" lede="It may have moved, or the address may have a typing mistake. Search for what you needed:"><SearchBox big /></PageHead>
      <div className="wrap page narrow">
      <Rows items={[{ href: "/", name: "Check a website", text: "Paste a domain, web address, IP address or email" }, { href: "/tools", name: "Browse all tools" }, { href: "/providers", name: "Compare hosting providers" }]} />
      </div>
    </>
  );
}
