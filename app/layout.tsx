import type { Metadata } from "next";
import { Anek_Latin, IBM_Plex_Mono } from "next/font/google";
import Link from "next/link";
import Shell from "@/components/Shell";
import Clarity from "@/components/Clarity";
import { brand, types } from "@/lib/data";
import { guideById, guides } from "@/lib/guides";
import { topics } from "@/lib/topics";
import { toolById } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";
import { aboutPages } from "@/lib/author";
import "./kokonut.css";
import "./globals.css";

const anek = Anek_Latin({ subsets: ["latin"], variable: "--font-anek", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: "400", variable: "--font-plex", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${brand}: hosting, servers and domains in one place`, template: `%s | ${brand}` },
  openGraph: { siteName: brand, type: "website" },
  twitter: { card: "summary_large_image" },
  description: "Free domain, DNS, SSL, email and website tools explained in plain words, plus hosting prices with renewals, and fixes for common website errors.",
};

const FOOT_GUIDES = ["start-here", "hosting-renewal-prices", "website-cost-india", "connect-domain-to-hosting", "move-website-no-downtime", "email-going-to-spam", "502-bad-gateway"];
const FOOT_TOOLS = ["dns-lookup", "whois", "ssl-check", "website-down", "my-ip", "spf", "page-speed", "json"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${anek.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('side')==='off')document.documentElement.dataset.side='off'}catch(e){}" }} />
        <Clarity />
      </head>
      <body>
        <a className="sr-only skip" href="#main">Skip to content</a>
        <Shell>
          <main id="main">{children}</main>
          <footer id="foot">
            <div className="wrap foot-grid">
              <div><h2>Hosting</h2><ul>{types.map((t) => <li key={t.id}><Link href={`/providers/${t.id}`}>{t.short}</Link></li>)}</ul></div>
              <div><h2>Tools</h2><ul>{FOOT_TOOLS.map((id) => <li key={id}><Link href={`/tools/${id}`} prefetch={false}>{toolById(id)!.name}</Link></li>)}<li><Link href="/tools">All tools</Link></li></ul></div>
              <div><h2>Learn</h2><ul>{topics.filter((t) => guides.some((g) => g.topic === t.id)).map((t) => <li key={t.id}><Link href={`/guides#${t.id}`}>{t.name}</Link></li>)}<li><Link href="/guides#glossary">Glossary</Link></li></ul></div>
              {guides.length > 0 && <div><h2>Guides</h2><ul>{FOOT_GUIDES.map(guideById).map((g) => g && <li key={g.id}><Link href={`/guides/${g.id}`} prefetch={false}>{g.title}</Link></li>)}<li><Link href="/guides">All guides</Link></li><li><Link href="/site-map">Site map</Link></li></ul></div>}
              <div><h2>About</h2><ul>{aboutPages.map(([href, name]) => <li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul></div>
            </div>
            <div className="wrap foot-note">
              <p>We don&apos;t sell hosting. Buying happens on the provider&apos;s own site; confirm prices, locations and terms there. Some links, marked as affiliate links, may earn us a commission at no extra cost to you, and those providers are listed first.</p>
              <p>To run a check, what you enter is sent to our server and, where needed, to public services such as DNS resolvers, registries, certificate logs, ipwho.is, HackerTarget, Google and the W3C validators. Only check sites you are allowed to test.</p>
              <p className="clarity-note">We use Microsoft Clarity, which uses cookies and records how pages are used, such as clicks and scrolling. What you type into tools and the results are hidden from it.</p>
              <div className="foot-badges">
                <a href="https://twelve.tools" target="_blank"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="148" height="40" loading="lazy" decoding="async" /></a>
                <a href="https://fazier.com/launches/hostingkit.site" target="_blank"><img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&amp;theme=dark" alt="Fazier badge" width="120" height="51" loading="lazy" decoding="async" /></a>
              </div>
            </div>
          </footer>
        </Shell>
      </body>
    </html>
  );
}
