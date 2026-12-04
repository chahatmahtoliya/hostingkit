"use client";
import { useState } from "react";
import Link from "next/link";
import { types, guides } from "@/lib/data";

const GOALS = [
  ["A portfolio or landing page", "static", "put-a-website-online"],
  ["A blog or business site", "shared", "put-a-website-online"],
  ["An online store", "wordpress", "hosting-types"],
  ["A web app or API", "platform", "hosting-types"],
  ["A game server or bot", "vps", "choose-a-vps"],
  ["Something that must scale", "cloud", "hosting-types"],
];

export default function Finder() {
  const [i, setI] = useState(0);
  const [, typeId, guideId] = GOALS[i];
  const t = types.find((x) => x.id === typeId)!;
  const g = guides.find((x) => x.id === guideId)!;
  return (
    <>
      <div className="choices" role="group" aria-label="What are you building?">
        {GOALS.map(([label], n) => <button type="button" className="choice" key={label} aria-pressed={n === i} onClick={() => setI(n)}>{label}</button>)}
      </div>
      <div className="answer" style={{ "--c": t.color } as React.CSSProperties} aria-live="polite">
        <h3>Start here: {t.name}</h3>
        <p>{t.line} Good for: {t.for}.</p>
        <div className="row-act"><Link className="btn" href={`/providers/${t.id}`}>See providers</Link><Link href={`/guides/${g.id}`}>Read: {g.title}</Link></div>
      </div>
    </>
  );
}
