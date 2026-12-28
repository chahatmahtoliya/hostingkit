import Link from "next/link";
import PageHead from "@/components/PageHead";
import { contactEmail } from "@/lib/author";

export const metadata = {
  title: "Contact HostingKit",
  description: "Email HostingKit about a wrong price, a mistake in a guide, a tool that isn't working or a privacy question, and see what to include in your message.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <>
      <PageHead art="email" title="Contact" lede="One address for corrections, broken tools, privacy and everything else." />
      <div className="wrap page narrow article">
        <p className="short-answer">Email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</p>
        <section>
          <h2>What to include</h2>
          <ul>
            <li><b>A wrong fact or price:</b> the page address, and a link that shows the right one. See <Link href="/how-we-check#corrections">how corrections work</Link>.</li>
            <li><b>A tool that fails:</b> the tool&apos;s name, the domain you checked and the message you saw.</li>
            <li><b>Privacy:</b> what you want to know. The <Link href="/privacy">privacy page</Link> may answer it already.</li>
          </ul>
          <p className="callout careful"><b>Careful.</b> Never send passwords, transfer codes, private keys or card numbers.</p>
        </section>
        <section>
          <h2>Trouble with your hosting account?</h2>
          <p>We don&apos;t sell or run hosting, so we can&apos;t open your account, refund you or restore a site. Your host has to do that. These may help: <Link href="/guides/hosting-refund-policy">how to ask for a refund</Link>, and <Link href="/guides/hosting-account-suspended">what to do when an account is suspended</Link>.</p>
        </section>
      </div>
    </>
  );
}
