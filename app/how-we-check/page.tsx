import Link from "next/link";
import PageHead from "@/components/PageHead";
import { contactEmail } from "@/lib/author";

export const metadata = {
  title: "How we check facts, prices and limits",
  description: "Where the prices, limits and fixes on HostingKit come from, what the dates on each page mean, how affiliate links are handled, and how to correct us.",
  alternates: { canonical: "/how-we-check" },
};

export default function Page() {
  return (
    <>
      <PageHead art="seo" title="How we check facts" lede="Where the numbers come from, what the dates mean, and what to do when we get something wrong." />
      <div className="wrap page narrow article">
        <section>
          <h2>Numbers come from the company&apos;s own page</h2>
          <p>Prices, limits, refund periods and policies are taken from the provider&apos;s own pages where those can be read. If only another site has the number, the guide says so. If we couldn&apos;t confirm something, we say that or leave it out. Every guide ends with the list of pages used.</p>
        </section>
        <section>
          <h2>The renewal price sits beside the first price</h2>
          <p>A low first price tells you little alone. Where a host publishes the renewal price, we show it, as in <Link href="/guides/hosting-renewal-prices">hosting renewal prices</Link>.</p>
        </section>
        <section>
          <h2>No invented tests</h2>
          <p>We haven&apos;t run speed or uptime tests on hosts, so we don&apos;t publish scores for them. When somebody else&apos;s test is mentioned, they are named. <Link href="/guides/hosting-reviews">How to read hosting reviews</Link> has the questions to ask of any review, ours included.</p>
        </section>
        <section>
          <h2>What the date on a page means</h2>
          <p>It is the day the guide&apos;s facts were last checked or its text last changed. We don&apos;t move it for small things like a new link. Hosts change prices without notice, so look at the linked page before you pay.</p>
        </section>
        <section>
          <h2>Affiliate links</h2>
          <p>Affiliate links are labelled, and appear in the provider listings, not inside the guides. Partners are listed first there, with a label. They are not allowed to change what a guide says. More is on the <Link href="/about">About page</Link>.</p>
        </section>
        <section>
          <h2>Tools show what they find at that moment</h2>
          <p>A tool reads public records or asks the website directly when you press the button. The answer can differ an hour later, or from another country.</p>
        </section>
        <section id="corrections">
          <h2>Found a mistake?</h2>
          <p>Write to <a href={`mailto:${contactEmail}?subject=Correction`}>{contactEmail}</a> with the page address, what is wrong, and a link that shows the right fact. If it is wrong, we correct the page and change its date.</p>
        </section>
      </div>
    </>
  );
}
