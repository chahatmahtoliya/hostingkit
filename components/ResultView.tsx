import type { Result } from "@/lib/result";

const WORD = { good: "Looks good", warn: "Needs a look", bad: "Problem found", info: "Result" };

export default function ResultView({ data }: { data: Result }) {
  return (
    <div className="result">
      <p className={`verdict ${data.status}`}><strong>{WORD[data.status]}.</strong> {data.summary}</p>
      {data.sections.map((s, i) => (
        <section key={i}>
          {s.title && <h3>{s.title}</h3>}
          {s.checks && (
            <ul className="checks">
              {s.checks.map((c, n) => (
                <li key={n} className={c.ok === true ? "good" : c.ok === "warn" ? "warn" : "bad"}>
                  <b>{c.ok === true ? "Pass" : c.ok === "warn" ? "Warning" : "Fail"}</b>
                  <span>{c.label}{c.detail && <small>{c.detail}</small>}</span>
                </li>
              ))}
            </ul>
          )}
          {s.rows && <dl className="pairs">{s.rows.map(([k, v], n) => <div key={n}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
          {s.table && (
            <div className="table-wrap">
              <table>
                <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>{s.table.rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
          {s.list && <ul className="items">{s.list.map((x, n) => <li key={n}>{x}</li>)}</ul>}
          {s.pre && <><pre tabIndex={0}>{s.pre}</pre><button type="button" className="btn light" onClick={(e) => { const b = e.currentTarget; navigator.clipboard.writeText(s.pre!).then(() => (b.textContent = "Copied"), () => (b.textContent = "Couldn't copy")); }}>Copy</button></>}
          {/* Only web addresses become links. */}
          {s.links && <ul className="items">{s.links.filter((l) => /^(https?:\/\/|\/)/.test(l.href)).map((l, n) => <li key={n}><a href={l.href} {...(l.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer nofollow" })}>{l.label}</a></li>)}</ul>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.image && /^(https?:|data:image\/)/.test(s.image.src) && <img className="shot" src={s.image.src} alt={s.image.alt} referrerPolicy="no-referrer" />}
        </section>
      ))}
    </div>
  );
}
