// The working checker in the middle of a guide, with the guide's other tools under it.
import Link from "next/link";
import type { GuideCheck as Check } from "@/lib/reading";
import { toolById } from "@/lib/catalog";
import ToolRunner from "./ToolRunner";

export default function GuideCheck({ check, tools }: { check: Check; tools: string[] }) {
  const others = tools.filter((id) => id !== check.tool).map((id) => toolById(id)!);
  return (
    <section className="guide-check" id="check" aria-labelledby="check-title">
      <div className="guide-check-head">
        <h2 id="check-title">{check.title}</h2>
        <p>{check.text}</p>
      </div>
      <ToolRunner id={check.tool} />
      {others.length > 0 && <div className="guide-check-more">
        <h3>Related tools</h3>
        <ul>{others.map((t) => <li key={t.id}><Link href={`/tools/${t.id}`} prefetch={false}><b>{t.name}</b><span>{t.what}</span></Link></li>)}</ul>
      </div>}
    </section>
  );
}
