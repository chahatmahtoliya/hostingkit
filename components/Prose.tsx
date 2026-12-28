// Turns content blocks (content/types.ts) into page markup.
import Link from "next/link";
import type { Block, Source } from "@/content/types";
import { toolById } from "@/lib/catalog";
import { anchor } from "@/lib/guides";
import CopyButton from "./CopyButton";

/** **bold**, `code` and [links](/path). Nothing else is parsed. */
export function Inline({ text }: { text: string }): React.ReactNode {
  return text.split(/(`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part[0] === "`") return <code key={i}>{part.slice(1, -1)}</code>;
    if (part[0] === "*") return <b key={i}><Inline text={part.slice(2, -2)} /></b>;
    const [, label, href] = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)!;
    return href.startsWith("/") || href.startsWith("#")
      ? <Link key={i} href={href} prefetch={false}><Inline text={label} /></Link>
      : <a key={i} href={href} target="_blank" rel="noopener nofollow"><Inline text={label} /></a>;
  });
}

function One({ b }: { b: Block }) {
  if (typeof b === "string") return <p><Inline text={b} /></p>;
  if ("h3" in b) return <h3><Inline text={b.h3} /></h3>;
  if ("list" in b) return <ul>{b.list.map((x, i) => <li key={i}><Inline text={x} /></li>)}</ul>;
  if ("steps" in b) return <ol>{b.steps.map((x, i) => <li key={i}><Inline text={x} /></li>)}</ol>;
  if ("code" in b) return <figure className="code"><figcaption><span>{b.label || "Code"}</span><CopyButton text={b.code} /></figcaption><pre tabIndex={0}><code>{b.code}</code></pre></figure>;
  if ("tip" in b) return <p className="callout"><b>Good to know.</b> <Inline text={b.tip} /></p>;
  if ("warn" in b) return <p className="callout careful"><b>Careful.</b> <Inline text={b.warn} /></p>;
  if ("tool" in b) return <p className="callout try"><Link href={`/tools/${b.tool}`} prefetch={false}>{toolById(b.tool)!.name}</Link> <Inline text={b.why} /></p>;
  return <DataTable {...b.table} />;
}

/** `stack` turns each row into a labelled block on a phone, for tables where no column may be missed. */
export function DataTable({ head, rows, caption, stack }: { head: string[]; rows: string[][]; caption?: string; stack?: boolean }) {
  return (
    <div className={stack ? "table-wrap stack" : "table-wrap"} tabIndex={0} role="region" aria-label={caption || `${head[0]} table`}>
      <table>
        {caption && <caption><span><Inline text={caption} /></span></caption>}
        <thead><tr>{head.map((h, i) => <th key={i} scope="col"><Inline text={h} /></th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j} data-label={head[j]}><Inline text={c} /></td> : <th key={j} scope="row"><Inline text={c} /></th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Sections({ sections }: { sections: { h: string; body: Block[] }[] }) {
  return sections.map((s) => <section key={s.h} id={anchor(s.h)}><h2>{s.h}</h2>{s.body.map((b, i) => <One key={i} b={b} />)}</section>);
}

export function Faq({ items }: { items: [string, string][] }) {
  if (!items.length) return null;
  return <section id="questions" className="faq"><h2>People also ask</h2>{items.map(([q, a]) => <div key={q}><h3>{q}</h3><p><Inline text={a} /></p></div>)}</section>;
}

export function Sources({ items, checked }: { items: Source[]; checked: string }) {
  return (
    <section className="sources" id="sources">
      <h2>Where this comes from</h2>
      <p>Checked on {checked}. Prices and limits change, so confirm them on the linked page before you pay.</p>
      <ul>{items.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel={s.nofollow ? "noopener nofollow" : "noopener"}>{s.label}</a></li>)}</ul>
    </section>
  );
}

/** Beside the article on a wide screen; `fold` is the closed version above it on a phone. */
export function Contents({ sections, faq, fold }: { sections: { h: string }[]; faq: boolean; fold?: boolean }) {
  const list = <ul>{sections.map((s) => <li key={s.h}><a href={`#${anchor(s.h)}`}>{s.h}</a></li>)}{faq && <li><a href="#questions">People also ask</a></li>}</ul>;
  return fold ? <details className="toc fold"><summary>On this page</summary>{list}</details> : <nav className="toc" aria-label="On this page"><h2>On this page</h2>{list}</nav>;
}

export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
