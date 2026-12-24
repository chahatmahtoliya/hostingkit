import { toolById } from "@/lib/catalog";
import { STOPS, STOP_OF, type Check } from "@/lib/recognise";
import { Glyph, WORD, type Shown } from "./State";

const WORST: Shown[] = ["run", "wait", "bad", "warn", "failed", "good", "info"];
const short = (id: string) => toolById(id)!.name.replace(/ Checker$/, "");

const settled = (s?: Shown) => !!s && s !== "wait" && s !== "run";

/** The way to a site, stop by stop. With `states` it also shows progress and leads to each result. */
export default function Route({ checks, states, running, fresh, onPick }: { checks: Check[]; states?: Record<string, Shown>; running?: boolean; fresh?: boolean; onPick?: (id: string) => void }) {
  const stops = STOPS.map(([id, name]) => ({ id, name, ids: checks.map((c) => c.id).filter((c) => STOP_OF[c] === id) })).filter((s) => s.ids.length);
  const branched = stops.some((s) => s.id === "dns") && stops.some((s) => s.id === "email");
  const main = branched ? stops.filter((s) => s.id !== "email") : stops;
  const email = branched ? stops.find((s) => s.id === "email") : undefined;

  const parts = ({ name, ids }: (typeof stops)[number]) => {
    const state = states && WORST.find((w) => ids.some((id) => (states[id] ?? "wait") === w))!;
    return { state, body: (
      <>
        <span className={`dot ${state ?? "idle"}`}>{settled(state) && <Glyph s={state!} />}</span>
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
    <ol className={`route${states ? " live" : " idle-run"}${fresh ? " fresh" : ""}`} style={{ "--stops": main.length } as React.CSSProperties}>
      {(running || !states) && main.length > 1 && <li className="packet" aria-hidden="true" />}
      {main.map((s, i) => {
        const { state, body } = parts(s);
        const e = s.id === "dns" && email ? parts(email) : undefined;
        return (
          <li key={s.id} style={{ "--at": i / Math.max(1, main.length - 1) } as React.CSSProperties} className={`stop${settled(state) ? " done" : ""}${e ? " forks" : ""}`}>
            {body}
            {e && <div className={`stop branch${settled(e.state) ? " done" : ""}`}>{e.body}</div>}
          </li>
        );
      })}
    </ol>
  );
}
