import type { Metadata } from "next";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import Link from "next/link";
import Shell from "@/components/Shell";
import Clarity from "@/components/Clarity";
import { brand, types, guides } from "@/lib/data";
import { toolById } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${brand}: hosting, servers and domains in one place`, template: `%s | ${brand}` },
  description: "Free domain, DNS, SSL, email and website tools explained in plain words, plus hosting providers and beginner guides.",
};

const FOOT_TOOLS = ["dns-lookup", "whois", "ssl-check", "website-down", "my-ip", "spf", "page-speed", "json"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <head>
        <Clarity />
      </head>
      <body>
        <a className="sr-only skip" href="#main">Skip to content</a>
        <Shell>
          <main id="main">{children}</main>
          <footer id="foot">
            <div className="foot-grid">
              <div><h2>Hosting</h2><ul>{types.map((t) => <li key={t.id}><Link href={`/providers/${t.id}`}>{t.short}</Link></li>)}</ul></div>
              <div><h2>Tools</h2><ul>{FOOT_TOOLS.map((id) => <li key={id}><Link href={`/tools/${id}`} prefetch={false}>{toolById(id)!.name}</Link></li>)}<li><Link href="/tools">All tools</Link></li></ul></div>
              <div><h2>Learn</h2><ul>{guides.slice(0, 7).map((g) => <li key={g.id}><Link href={`/guides/${g.id}`}>{g.title}</Link></li>)}</ul></div>
            </div>
            <div className="foot-note">
              <p>We don&apos;t sell hosting. Buying happens on the provider&apos;s own site; confirm prices, locations and terms there. Some links, marked as affiliate links, may earn us a commission at no extra cost to you, and those providers are listed first.</p>
              <p>To run a check, what you enter is sent to our server and, where needed, to public services such as DNS resolvers, registries, certificate logs, ipwho.is, HackerTarget, Google and the W3C validators. Only check sites you are allowed to test.</p>
              <p className="clarity-note">We use Microsoft Clarity, which uses cookies and records how pages are used, such as clicks and scrolling. What you type into tools and the results are hidden from it.</p>
            </div>
          </footer>
        </Shell>
      </body>
    </html>
  );
}
