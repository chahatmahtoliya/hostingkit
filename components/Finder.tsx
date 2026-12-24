"use client";
import { useState } from "react";
import Link from "next/link";
import { providers, types } from "@/lib/data";
import index from "@/lib/index";

const GOALS = [
  ["A portfolio or landing page", "static", "put-a-website-online"],
  ["A blog or business site", "shared", "put-a-website-online"],
  ["An online store", "wordpress", "woocommerce-hosting"],
  ["A web app or API", "platform", "free-backend-hosting"],
  ["A game server or bot", "vps", "choose-a-vps"],
  ["Something that must scale", "cloud", "hosting-for-traffic"],
];

// Hosting types from "the host does everything" to "you run everything". Choosing a goal marks one row.
const domains = types.find((t) => t.id === "domain")!;
const hosting = types.filter((t) => t !== domains);
const count = (id: string) => providers.filter((p) => p.types.includes(id)).length;

export default function Finder() {
  const [i, setI] = useState(-1);
  const [, typeId, guideId] = GOALS[i] ?? [];
  const t = types.find((x) => x.id === typeId);
  const g = index.guides.find((x) => x.id === guideId);
  return (
    <>
      <div className="choices" role="group" aria-label="What are you building?">
        {GOALS.map(([label], n) => <button type="button" className="choice" key={label} aria-pressed={n === i} onClick={() => setI(n === i ? -1 : n)}>{label}</button>)}
      </div>
      <p className="finder-say" aria-live="polite">
        {t ? <>Start with <Link href={`/providers/${t.id}`}>{t.name}</Link>. Good for: {t.for}.{g && <> Read: <Link href={`/guides/${g.id}`}>{g.title}</Link>.</>}</> : "Choose what you are building to see where to start, or compare the types below."}
      </p>
      <div className="panel">
      <div className="scale-ends" aria-hidden="true"><span>Host does everything</span><span>You run everything</span></div>
      <ol className="scale">
        {hosting.map((x, n) => (
          <li key={x.id} className={x.id === typeId ? "picked" : undefined}>
            <Link href={`/providers/${x.id}`} prefetch={false}>
              <b>{x.name}</b>
              <span className="scale-line">{x.line}</span>
              <span className="scale-line-mark" aria-hidden="true"><i style={{ left: `${(n / (hosting.length - 1)) * 100}%` }} /></span>
              <span className="scale-you"><span className="sr-only">You handle: </span>{x.control}</span>
              <small>{count(x.id)} providers</small>
            </Link>
          </li>
        ))}
      </ol>
      </div>
      <p>Every site also needs an address: <Link href={`/providers/${domains.id}`}>compare {count(domains.id)} domain name providers</Link>.</p>
    </>
  );
}
