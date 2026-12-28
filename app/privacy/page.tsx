import Link from "next/link";
import PageHead from "@/components/PageHead";
import { contactEmail, policiesUpdated } from "@/lib/author";
import { longDate } from "@/lib/guides";

export const metadata = {
  title: "Privacy: what this site collects",
  description: "What happens to the domains and text you enter in HostingKit tools, which outside services see them, and what Microsoft Clarity and server logs record.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <>
      <PageHead art="security" title="Privacy" lede="What happens to what you type here, and what is recorded about your visit." />
      <div className="wrap page narrow article">
        <p className="checked">Updated {longDate(policiesUpdated)}</p>
        <section>
          <h2>No accounts</h2>
          <p>You don&apos;t sign up, so we don&apos;t ask for your name, password or payment details.</p>
        </section>
        <section>
          <h2>What you enter in a tool</h2>
          <p>Some tools work fully in your browser. Others send what you enter to our server, which looks up the answer. We don&apos;t keep a database of what people check.</p>
          <p>Where a check needs them, outside services receive the domain, web address or IP address being checked. They include DNS resolvers, domain registries, certificate logs, ipwho.is, HackerTarget, Google and the W3C validators. The website you check also sees a visit from us.</p>
          <p>Three tools contact another service straight from your browser, so that service also sees your IP address:</p>
          <ul>
            <li>The <Link href="/tools/grammar">grammar checker</Link> sends your text to LanguageTool. Don&apos;t paste anything confidential there.</li>
            <li>The <Link href="/tools/data-breach">data breach checker</Link> sends the first 5 characters of a scrambled fingerprint to Have I Been Pwned, never the password.</li>
            <li>The <Link href="/tools/my-ip">IP address tool</Link> asks ipify which address you are using.</li>
          </ul>
        </section>
        <section>
          <h2>Visit recording by Microsoft Clarity</h2>
          <p>We use Microsoft Clarity to see how pages are used. It sets cookies and records things like clicks and scrolling. What you type into tools, and the results, are hidden from it. Microsoft explains what it does with this data in the <a href="https://www.microsoft.com/privacy/privacystatement" target="_blank" rel="noopener">Microsoft Privacy Statement</a>. A browser setting or extension that blocks trackers will stop it, and the site still works.</p>
        </section>
        <section>
          <h2>Server logs</h2>
          <p>The site runs on Cloudflare. Like any web server, it handles your IP address and the page you asked for, and keeps logs to find faults. Words you search for on this site are part of the page address, so they can appear there. Your IP address is also used to limit checks to 30 a minute.</p>
        </section>
        <section>
          <h2>What is saved in your own browser</h2>
          <p>Whether you closed the sidebar is remembered until you clear site data. The hosts you picked to compare, and a value passed from one tool to the next, last until you close the tab.</p>
        </section>
        <section>
          <h2>Links to other companies</h2>
          <p>When you follow a link to a host, its own privacy policy applies. An affiliate link tells that host you came from us.</p>
        </section>
        <section>
          <h2>Questions</h2>
          <p>Write to <a href={`mailto:${contactEmail}?subject=Privacy`}>{contactEmail}</a>.</p>
        </section>
      </div>
    </>
  );
}
