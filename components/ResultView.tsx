"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "@/lib/motion";
import type { Result, Trip } from "@/lib/result";
import { faultsOf, reportText, urgency } from "@/lib/report";
import CopyButton from "./CopyButton";
import Fixes from "./Fixes";
import { Glyph } from "./State";

const plain = (url: string) => url.replace(/\/$/, "");

/** Each address a visitor may type, drawn as a line to where it ends. */
function Trips({ trips }: { trips: Trip[] }) {
  return (
    <ul className="trips">
      {trips.map((t) => (
        <li key={t.from} className={t.state}>
          <span className="trip-from">{t.from}</span>
          <span className="trip-line" aria-hidden="true"><Glyph s={t.state} /></span>
          <span className="trip-to"><span className="sr-only">leads to </span>{t.note}{t.to && plain(t.to) !== t.from && <small>Goes to {plain(t.to)}{t.hops > 1 && `, after ${t.hops} redirects`}</small>}</span>
        </li>
      ))}
    </ul>
  );
}

/** `bare` leaves out the verdict where a row above already says it. */
export default function ResultView({ data, tool, bare, onAgain }: { data: Result; tool: string; bare?: boolean; onAgain?: () => void }) {
  const [when] = useState(() => new Date());
  const faults = faultsOf(data);
  const toFix = faults.filter((f) => urgency(f) < 3), silent = faults.filter((f) => urgency(f) === 3);
  const fine = data.sections.flatMap((s) => s.checks ?? []).filter((c) => c.ok === true).length;
  const count = [toFix[0]?.label && `${toFix.length} to fix`, fine && `${fine} already fine`, silent.length && `${silent.length} couldn't be checked`, `checked at ${when.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`].filter(Boolean).join(", ");
  // The answer lands first, then each address travels its line, then the rest settles. It takes about a second.
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const g = motion();
    if (!g || bare) return;
    const ctx = g.context((self) => {
      const all = (q: string) => self.selector!(q) as Element[];
      const t = g.timeline({ defaults: { ease: "power3.out" } });
      const draw = (q: string, at: number, each = 0) => { if (all(q).length) t.fromTo(q, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, stagger: each, clearProps: "strokeDasharray,strokeDashoffset" }, at); };
      t.from(".verdict .dot", { scale: 0.4, duration: 0.5, ease: "back.out(2.2)", clearProps: "transform" }, 0);
      draw(".verdict .dot path", 0.18);
      all(".trips li").forEach((li, i) => {
        const at = 0.25 + i * 0.13, [line, end, to] = [".trip-line", ".trip-line .glyph", ".trip-to"].map((q) => li.querySelector(q));
        t.fromTo(line, { "--reach": 0 }, { "--reach": 1, duration: 0.45, ease: "power2.inOut", clearProps: "--reach" }, at)
          .from(end, { scale: 0, duration: 0.35, ease: "back.out(2.4)", clearProps: "transform" }, at + 0.36)
          .from(to, { opacity: 0, duration: 0.25, clearProps: "opacity" }, at + 0.4);
      });
      draw(".passed path", 0.45, 0.05);
    }, box);
    return () => ctx.revert();
  }, [data, bare]);
  return (
    <div className="result" ref={box}>
      {!bare && (
        <div className={`verdict ${data.status}`}>
          <span className={`dot ${data.status}`}><Glyph s={data.status} /></span>
          <div>
            <p>{data.summary}</p>
            {(faults.length > 0 || fine > 0) && <small>{count.charAt(0).toUpperCase() + count.slice(1)}</small>}
          </div>
          {toFix.length > 0 && <div className="verdict-act"><CopyButton text={reportText(tool, data, when)} name="Copy report for your developer or host" look="btn light" />{onAgain && <button type="button" className="btn light" onClick={onAgain}>Check again</button>}</div>}
        </div>
      )}
      {data.sections.filter((s) => s.trips).map((s, i) => <section key={`t${i}`}><h3>{s.title}</h3><Trips trips={s.trips!} /></section>)}
      {toFix.length > 0 && <Fixes faults={toFix} tool={tool} />}
      {data.sections.filter((s) => !s.trips && !(s.checks && s.checks.every((c) => c.ok !== true))).map((s, i) => (
        <section key={i}>
          {(s.title || s.checks) && <h3>{s.checks ? (s.title ? `${s.title}: already fine` : "Already fine") : s.title}</h3>}
          {/* Faults are in the list above, so only what passed is left here. */}
          {s.checks && <ul className="passed">{s.checks.filter((c) => c.ok === true).map((c, n) => <li key={n}><Glyph s="good" /><span>{c.label}{c.detail && <small>{c.detail}</small>}</span></li>)}</ul>}
          {s.rows && <dl className="pairs">{s.rows.map(([k, v], n) => <div key={n}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
          {s.table && (
            <div className="table-wrap" tabIndex={0} role="region" aria-label={s.title || "Result table"}>
              <table>
                <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>{s.table.rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          {s.list && <ul className="items">{s.list.map((x, n) => <li key={n}>{x}</li>)}</ul>}
          {s.pre && <><pre tabIndex={0}>{s.pre}</pre><CopyButton text={s.pre} /></>}
          {/* Only web addresses become links. */}
          {s.links && <ul className="items">{s.links.filter((l) => /^(https?:\/\/|\/)/.test(l.href)).map((l, n) => <li key={n}><a href={l.href} {...(l.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer nofollow" })}>{l.label}</a></li>)}</ul>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.image && /^(https?:|data:image\/)/.test(s.image.src) && <img className="shot" src={s.image.src} alt={s.image.alt} referrerPolicy="no-referrer" />}
        </section>
      ))}
      {silent.length > 0 && <section><h3>Couldn&apos;t be checked</h3><p>These didn&apos;t answer us, so this says nothing about your site: {silent.map((f) => f.label.replace(/: couldn't check$/, "")).join(", ")}. Try again in a few minutes.</p></section>}
    </div>
  );
}
