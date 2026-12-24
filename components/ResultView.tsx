import type { Result } from "@/lib/result";
import CopyButton from "./CopyButton";
import State from "./State";

// What needs attention comes first.
const need = (ok: boolean | "warn") => (ok === false ? 0 : ok === "warn" ? 1 : 2);

/** `bare` leaves out the verdict where a row above already says it. */
export default function ResultView({ data, bare }: { data: Result; bare?: boolean }) {
  return (
    <div className="result">
      {!bare && <div className={`verdict ${data.status}`}><State s={data.status} /><p>{data.summary}</p></div>}
      {data.sections.map((s, i) => (
        <section key={i}>
          {s.title && <h3>{s.title}</h3>}
          {s.checks && (
            <ul className="checks">
              {[...s.checks].sort((a, b) => need(a.ok) - need(b.ok)).map((c, n) => <li key={n}><State s={c.ok === true ? "good" : c.ok === "warn" ? "warn" : "bad"} /><span>{c.label}{c.detail && <small>{c.detail}</small>}</span></li>)}
            </ul>
          )}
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
    </div>
  );
}
