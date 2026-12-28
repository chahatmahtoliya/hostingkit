"use client";
import { useEffect, useRef, useState } from "react";
import { toolById } from "@/lib/catalog";
import { STOPS, STOP_OF, type Check } from "@/lib/recognise";
import { act, journey } from "@/lib/journey";
import { loadMotion, motion } from "@/lib/motion";
import { Glyph, WORD, type Shown } from "./State";
import StopArt from "./StopArt";

const WORST: Shown[] = ["run", "wait", "bad", "warn", "failed", "good", "info"];
const short = (id: string) => toolById(id)!.name.replace(/ Checker$/, "");

const settled = (s?: Shown) => !!s && s !== "wait" && s !== "run";

/** The way to a site, stop by stop. With `states` it also shows progress and leads to each result. */
export default function Route({ checks, states, running, fresh, onPick }: { checks: Check[]; states?: Record<string, Shown>; running?: boolean; fresh?: boolean; onPick?: (id: string) => void }) {
  const stops = STOPS.map(([id, name]) => ({ id, name, ids: checks.map((c) => c.id).filter((c) => STOP_OF[c] === id) })).filter((s) => s.ids.length);
  const branched = stops.some((s) => s.id === "dns") && stops.some((s) => s.id === "email");
  const main = branched ? stops.filter((s) => s.id !== "email") : stops;
  const email = branched ? stops.find((s) => s.id === "email") : undefined;

  const route = useRef<HTMLOListElement>(null);
  const trip = useRef<ReturnType<typeof journey>>(undefined);
  const [moving, setMoving] = useState(false); // there is a trip to pause
  const [paused, setPaused] = useState(false);
  const held = useRef(false);
  const idle = !states, key = checks.map((c) => c.id).join();

  // Before a check: the trip plays while the route is on screen, and is laid out again when its size changes.
  useEffect(() => {
    const el = route.current;
    if (!idle || !el || el.querySelectorAll(":scope > .stop").length < 2) return;
    let ctx: { revert: () => void } | undefined, gone = false, seen = false, width = 0, timer = 0;
    const play = () => { if (seen && !held.current) trip.current?.play(); else trip.current?.pause(); };
    const build = () => {
      const g = motion();
      if (!g || gone) return;
      ctx?.revert();
      ctx = g.context(() => { trip.current = journey(g, el); });
      play();
    };
    const size = new ResizeObserver(([x]) => { if (Math.abs(x.contentRect.width - width) < 1) return; width = x.contentRect.width; clearTimeout(timer); timer = window.setTimeout(build, 150); });
    const eye = new IntersectionObserver(([x]) => { seen = x.isIntersecting; play(); }, { threshold: 0.2 });
    loadMotion().then((g) => { if (!g || gone) return; setMoving(true); size.observe(el); eye.observe(el); });
    return () => { gone = true; clearTimeout(timer); size.disconnect(); eye.disconnect(); ctx?.revert(); trip.current = undefined; setMoving(false); };
  }, [idle, key]);

  // During a check: a stop does its job at the moment its last result comes in.
  const before = useRef<Set<string>>(new Set());
  useEffect(() => {
    const now = new Set<string>();
    route.current?.querySelectorAll<HTMLElement>(".stop.done").forEach((el) => {
      const id = el.dataset.stop!, g = motion();
      now.add(id);
      if (states && fresh && g && !before.current.has(id)) act(g, el);
    });
    before.current = states ? now : new Set();
  }, [states, fresh]);

  const toggle = () => { held.current = !paused; setPaused(!paused); if (paused) trip.current?.play(); else trip.current?.pause(); };

  const parts = ({ id: stop, name, ids }: (typeof stops)[number]) => {
    const state = states && WORST.find((w) => ids.some((id) => (states[id] ?? "wait") === w))!;
    return { state, body: (
      <>
        <span className={`node ${state ?? "idle"}`}><span className="halo" /><StopArt id={stop} />{settled(state) && <span className={`dot ${state}`}><Glyph s={state!} /></span>}</span>
        <div className="stop-body">
          <b>{name}{state && <span className="sr-only">: {WORD[state]}</span>}</b>
          <ul>{ids.map((id) => (
            <li key={id}>{states
              ? <a href={`#r-${id}`} onClick={() => onPick?.(id)}>{short(id)}<span className={`mini ${states[id] ?? "wait"}`}><Glyph s={states[id] ?? "wait"} /><span className="sr-only">{WORD[states[id] ?? "wait"]}</span></span></a>
              : short(id)}</li>
          ))}</ul>
        </div>
      </>
    ) };
  };

  return (
    <>
    <ol ref={route} className={`route${states ? " live" : " idle-run"}${fresh ? " fresh" : ""}`} style={{ "--cols": main.length > 1 ? `repeat(${main.length - 1}, minmax(0, 1fr)) minmax(0, var(--last))` : "1fr" } as React.CSSProperties}>
      {(running || !states) && main.length > 1 && <li className="packet" aria-hidden="true" />}
      {!states && email && <li className="packet" aria-hidden="true" />}
      {main.map((s) => {
        const { state, body } = parts(s);
        const e = s.id === "dns" && email ? parts(email) : undefined;
        return (
          <li key={s.id} data-stop={s.id} className={`stop${settled(state) ? " done" : ""}${e ? " forks" : ""}`}>
            {body}
            {e && <div data-stop="email" className={`stop branch${settled(e.state) ? " done" : ""}`}>{e.body}</div>}
          </li>
        );
      })}
    </ol>
    {moving && <button type="button" className="icon-btn map-pause" aria-label={paused ? "Play animation" : "Pause animation"} title={paused ? "Play animation" : "Pause animation"} onClick={toggle}><svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d={paused ? "M6 4l10 6-10 6z" : "M5 4h3.500v12H5zM11.500 4H15v12h-3.500z"} /></svg></button>}
    </>
  );
}
