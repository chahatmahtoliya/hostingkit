"use client";
import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { toolById } from "@/lib/catalog";
import index from "@/lib/index";
import { motion } from "@/lib/motion";
import type { Fix } from "@/lib/result";
import { URGENCY, urgency, type Fault } from "@/lib/report";
import CopyButton from "./CopyButton";

function Code({ text, label }: { text: string; label?: string }) {
  return <figure className="code"><figcaption><span>{label || "Code"}</span><CopyButton text={text} /></figcaption><pre tabIndex={0}>{text}</pre></figure>;
}
const Steps = ({ items }: { items: string[] }) => (items.length === 1 ? <p>{items[0]}</p> : <ol>{items.map((s) => <li key={s}>{s}</li>)}</ol>);

function HowTo({ fix, tool }: { fix: Fix; tool: string }) {
  const [at, setAt] = useState(0);
  const id = useId();
  const o = fix.options?.[at];
  // The dark marker slides from the old choice to the new one, and the steps below change with it.
  const mark = useRef<HTMLElement>(null), way = useRef<HTMLDivElement>(null), from = useRef<DOMRect>(null);
  const pick = (i: number) => { from.current = mark.current?.getBoundingClientRect() ?? null; setAt(i); };
  useLayoutEffect(() => {
    const g = motion(), was = from.current, now = mark.current?.getBoundingClientRect();
    from.current = null;
    if (!g || !was || !now) return;
    const ctx = g.context(() => {
      g.from(mark.current, { x: was.left - now.left, y: was.top - now.top, width: was.width, height: was.height, duration: 0.38, ease: "power3.out", clearProps: "all" });
      g.from(way.current, { opacity: 0, duration: 0.3, ease: "power1.out", clearProps: "opacity" });
    });
    return () => ctx.revert();
  }, [at]);
  const guide = index.guides.find((g) => g.id === fix.guide);
  return (
    <div className="fix-body">
      <p>{fix.why}</p>
      {fix.where && <p>Change it in: <b>{fix.where}</b></p>}
      {fix.steps && <Steps items={fix.steps} />}
      {o && (
        <div>
          {fix.options!.length > 1 && (
            <div className="ways" role="group" aria-label="Where your site runs">
              {fix.options!.map((x, i) => <button key={x.name} type="button" aria-pressed={i === at} aria-controls={id} onClick={() => { if (i !== at) pick(i); }}>{i === at && <i ref={mark} aria-hidden="true" />}{x.name}{x.seen && <small>your server</small>}</button>)}
            </div>
          )}
          <div id={id} ref={way}><Steps items={o.steps} />{o.code && <Code text={o.code} label={o.codeLabel} />}</div>
        </div>
      )}
      {fix.code && <Code text={fix.code} label={fix.codeLabel} />}
      {fix.confirm && <p><b>To confirm it worked:</b> {fix.confirm}</p>}
      {(guide || (fix.tool && fix.tool !== tool)) && (
        <p className="fix-more">
          {guide && <Link href={`/guides/${guide.id}`} prefetch={false}>{guide.title}</Link>}
          {fix.tool && fix.tool !== tool && <Link href={`/tools/${fix.tool}`} prefetch={false}>Open the {toolById(fix.tool)!.name}</Link>}
        </p>
      )}
    </div>
  );
}

/** What is wrong, most urgent first, each with its own steps. */
export default function Fixes({ faults, tool }: { faults: Fault[]; tool: string }) {
  // The verdict above already names a fault that has no line of its own.
  if (faults.length === 1 && !faults[0].label) return <section className="fixes"><h3>What to do</h3><HowTo fix={faults[0].fix!} tool={tool} /></section>;
  return (
    <section className="fixes">
      <h3>{faults.length === 1 ? "What to fix" : "What to fix, most urgent first"}</h3>
      <ul>
        {faults.map((f, i) => (
          <li key={i} className={`u${urgency(f)}`}>
            <details open={i === 0}>
              <summary><span className="fix-name"><b>{f.label}</b>{f.detail && <small>{f.detail}</small>}</span><span className="fix-rank">{URGENCY[urgency(f)]}</span></summary>
              {f.fix && <HowTo fix={f.fix} tool={tool} />}
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
