"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ResultView from "./ResultView";
import Route from "./Route";
import State, { WORD, type Shown } from "./State";
import { why } from "@/lib/why";
import { toolById } from "@/lib/catalog";
import { inputFor, recognise, STOPS, STOP_OF, type Check, type Match } from "@/lib/recognise";
import { runTool, errorText } from "@/lib/run";
import type { Result } from "@/lib/result";

type Outcome = { data?: Result; error?: string };

// One click fills the box, so a first visit shows what it accepts.
const EXAMPLES = ["example.com", "8.8.8.8", "mx: gmail.com"];
const DOMAIN = recognise("example.com")!;
const RANK: Shown[] = ["bad", "warn", "failed", "good", "info", "run", "wait"];
const shown = (o?: Outcome): Shown => o?.data?.status ?? (o?.error ? "failed" : "wait");
// What went wrong, in the row itself, rather than a general line about the check.
function headline(o: Outcome) {
  const failed = o.data?.sections.flatMap((s) => s.checks ?? []).filter((c) => c.ok === false).map((c) => c.label) ?? [];
  return o.data?.status === "bad" && failed.length ? `${failed.slice(0, 2).join(". ")}.` : o.data?.summary ?? o.error;
}
// A finished report outlives the page, so coming back from a tool does not mean running it all again.
type Saved = { report: { value: string; match: Match }; outcomes: Record<string, Outcome>; order: string[]; opened: Record<string, boolean> };
let saved: Saved | null = null;

// Checks run in the order of the route, so progress moves along the line.
const along = (c: Check) => STOPS.findIndex(([id]) => id === STOP_OF[c.id]);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function tally(all: Shown[]) {
  const n = (s: Shown) => all.filter((x) => x === s).length;
  return [
    n("bad") && plural(n("bad"), "problem", "problems"), n("warn") && `${n("warn")} to improve`, n("good") && `${n("good")} good`,
    n("info") && `${n("info")} for information`, n("failed") && `${n("failed")} couldn't be checked`,
  ].filter(Boolean).join(", ");
}

export default function CheckAnything({ children }: { children: React.ReactNode }) {
  const [q, setQ] = useState("");
  const [report, setReport] = useState<{ value: string; match: Match } | null>(null);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [order, setOrder] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [active, setActive] = useState<string[]>([]);
  const [fresh, setFresh] = useState(true);
  const [retrying, setRetrying] = useState("");
  const [said, setSaid] = useState("");
  const router = useRouter();
  const run = useRef(0);
  const touched = useRef(false);
  const restored = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const tops = useRef<Record<string, number> | null>(null);
  const match = recognise(q);
  // The map shows a finished or running report until something else is typed.
  const live = report && report.value === q.trim() ? report : null;
  const mapped = (live?.match ?? match ?? DOMAIN).checks;
  const onRoute = mapped.length > 1 && mapped.some((c) => STOP_OF[c.id]);

  const one = (c: Check): Promise<Outcome> => runTool(c.id, inputFor(c)).then((data) => ({ data }), (e) => ({ error: errorText(e) }));
  const byNeed = (ids: string[], o: Record<string, Outcome>) => [...ids].sort((a, b) => RANK.indexOf(shown(o[a])) - RANK.indexOf(shown(o[b])));

  // Rows glide to a new order instead of jumping: remember where each was, then slide it from there.
  const rows = () => [...(list.current?.children ?? [])] as HTMLElement[];
  const reorder = (ids: string[]) => { tops.current = Object.fromEntries(rows().map((el) => [el.id, el.offsetTop])); setOrder(ids); };
  useLayoutEffect(() => {
    const before = tops.current;
    tops.current = null;
    if (!before || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const el of rows()) {
      const by = (before[el.id] ?? el.offsetTop) - el.offsetTop;
      if (by) el.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.16, 1, .3, 1)" });
    }
  }, [order]);

  const checkAll = useCallback(async (value: string, m: Match) => {
    const mine = ++run.current;
    const queue = [...m.checks].sort((a, b) => along(a) - along(b));
    const ids = queue.map((c) => c.id);
    const got: Record<string, Outcome> = {};
    touched.current = false;
    setReport({ value, match: m });
    setOutcomes({});
    setOpened({});
    setFinished(false);
    setRetrying("");
    setActive([]);
    setFresh(true);
    setSaid("Checks started.");
    restored.current = false;
    saved = null;
    setOrder(ids);
    // A few at a time: the server can only open so many connections at once.
    const worker = async () => {
      for (let c = queue.shift(); c && mine === run.current; c = queue.shift()) {
        const { id } = c;
        setActive((s) => [...s, id]);
        const outcome = await one(c);
        got[id] = outcome;
        if (mine === run.current) { setOutcomes((s) => ({ ...s, [id]: outcome })); setActive((s) => s.filter((x) => x !== id)); }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    if (mine !== run.current) return;
    setFinished(true);
    setSaid(`All checks finished: ${tally(ids.map((id) => shown(got[id])))}.`);
    // Problems move to the top once, unless someone is already reading a row.
    if (!touched.current) {
      reorder(byNeed(ids, got));
      setOpened(Object.fromEntries(ids.filter((id) => shown(got[id]) === "bad" || ids.length === 1).map((id) => [id, true])));
    }
  }, []);

  // After a new report appears: keyboard focus goes to its heading, the view to the map.
  useEffect(() => {
    if (!report || restored.current) return;
    heading.current?.focus({ preventScroll: true });
    const target = map.current ?? heading.current;
    target?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [report]);

  // The header button leads here from other pages, ready to type.
  useEffect(() => { if (location.hash === "#anything") document.getElementById("anything")?.focus({ preventScroll: true }); }, []);

  // Search hands a domain over inside this tab, never in the address, so it stays out of server logs.
  useEffect(() => {
    try {
      const value = sessionStorage.getItem("check");
      const m = value && recognise(value);
      if (!value || !m) {
        if (!saved) return;
        restored.current = true;
        setFresh(false);
        setQ(saved.report.value); setReport(saved.report); setOutcomes(saved.outcomes); setOrder(saved.order); setOpened(saved.opened); setFinished(true);
        return;
      }
      sessionStorage.removeItem("check");
      setQ(value);
      checkAll(value, m);
    } catch { /* storage blocked */ }
  }, [checkAll]);

  useEffect(() => { if (report && finished) saved = { report, outcomes, order, opened }; }, [report, finished, outcomes, order, opened]);

  function openTool({ id, value }: Check) {
    const field = toolById(id)!.inputs[0].name;
    try { sessionStorage.setItem("prefill", JSON.stringify({ id, field, value })); } catch { /* storage blocked */ }
    router.push(`/tools/${id}`);
  }
  async function retry(c: Check) {
    const mine = run.current;
    if (retrying) return;
    const name = toolById(c.id)!.name;
    setRetrying(c.id);
    setSaid(`Trying ${name} again.`);
    const outcome = await one(c);
    if (mine !== run.current) return;
    setRetrying("");
    setOutcomes((s) => ({ ...s, [c.id]: outcome }));
    setSaid(`${name}: ${WORD[shown(outcome)]}.`);
    // The button goes away once the check works, so focus moves to its row.
    if (outcome.data) document.querySelector<HTMLElement>(`#r-${c.id} summary`)?.focus();
  }
  function sortNow() {
    reorder(byNeed(order, outcomes));
    setOpened((s) => ({ ...s, ...Object.fromEntries(order.filter((id) => shown(outcomes[id]) === "bad").map((id) => [id, true])) }));
    heading.current?.focus();
  }
  const set = (id: string, open: boolean) => { touched.current = true; setOpened((s) => ({ ...s, [id]: open })); };

  const running = !!live && !finished;
  const done = Object.keys(outcomes).length;
  const total = report?.match.checks.length ?? 0;
  const states = report ? Object.fromEntries(report.match.checks.map((c) => [c.id, c.id === retrying || active.includes(c.id) ? "run" : shown(outcomes[c.id])])) : {};
  const summary = tally(Object.values(states));
  const sorted = byNeed(order, outcomes).every((id, i) => shown(outcomes[id]) === shown(outcomes[order[i]]));

  return (
    <>
      <div className="hero" data-clarity-mask="true">
        <div className="wrap">
          <div className="hero-top">
          {children}
          <form className="ask" onSubmit={(e) => { e.preventDefault(); if (running) return; if (match) checkAll(q.trim(), match); else if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); else document.getElementById("anything")?.focus(); }}>
            <label htmlFor="anything">Domain, web address, IP address or email</label>
            <div className="ask-row">
              <input id="anything" value={q} onChange={(e) => setQ(e.target.value)} placeholder="yourname.com" autoComplete="off" autoCapitalize="off" spellCheck={false} />
              <button type="submit" className="btn" aria-busy={running}>{running ? `Checking ${done} of ${total}` : match ? (match.checks.length === 1 ? "Run check" : `Run ${match.checks.length} checks`) : q.trim() ? "Search" : "Check"}</button>
            </div>
            <div className="ask-under">
              {!q && <>Try {EXAMPLES.map((x) => <button type="button" key={x} onClick={() => { setQ(x); document.getElementById("anything")?.focus(); }}>{x}</button>)}</>}
              <p aria-live="polite">{match ? `That looks like ${match.kind}.` : ""}</p>
            </div>
          </form>
          <img className="hero-house" src="/brand/house.svg" alt="" width="520" height="330" />
          </div>
          <div className="map" ref={map}>
            {onRoute ? (
              <>
                <h2>{live ? (finished ? `${summary}.` : `${done} of ${total} checks finished`) : "The stops between a visitor and your site, and what we check at each"}</h2>
                <Route checks={mapped} states={live ? states : undefined} running={running} fresh={fresh} onPick={(id) => set(id, true)} />
              </>
            ) : <h2>This runs one tool: {toolById(mapped[0].id)!.name}</h2>}
          </div>
        </div>
      </div>

      {report && (
        <section className="wrap report" data-clarity-mask="true" aria-labelledby="report-title">
          <h2 id="report-title" ref={heading} tabIndex={-1}>Results for {report.value.length > 60 ? `${report.value.slice(0, 60)}…` : report.value}</h2>
          <p className="tally">{!finished ? "Results are filled in as they arrive." : total > 1 ? "Open a row for the details and why it matters." : ""}</p>
          <p className="sr-only" role="status">{said}</p>
          {finished && !sorted && <button type="button" className="btn light" onClick={sortNow}>Show problems first</button>}
          <ul className={fresh ? "rows fresh" : "rows"} ref={list}>
            {order.map((id) => {
              const c = report.match.checks.find((x) => x.id === id)!;
              const o = outcomes[id];
              const t = toolById(id)!;
              return (
                <li key={id} id={`r-${id}`} className={states[id]}>
                  <details open={!!opened[id]}>
                    <summary onClick={(e) => { e.preventDefault(); set(id, !opened[id]); }}>
                      <State s={states[id]} />
                      <span className="row-text"><b>{t.name}</b><span>{(o && headline(o)) ?? t.what}</span></span>
                    </summary>
                    <div className="row-more">
                      {o?.error && <p>This does not mean your site has a fault. The check itself did not finish.</p>}
                      {o?.data && headline(o) !== o.data.summary && <p>{o.data.summary}</p>}
                      {o?.data && <ResultView data={o.data} tool={id} bare />}
                      <p className="row-why"><b>Why this matters.</b> {why[id]}</p>
                      <div className="row-act">
                        {o?.error && <button type="button" className="btn light" aria-busy={retrying === id} onClick={() => retry(c)}>{retrying === id ? "Checking..." : "Try again"}</button>}
                        <button type="button" className="link" onClick={() => openTool(c)}>Open this tool</button>
                      </div>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
