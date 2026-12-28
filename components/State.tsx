// One set of words and shapes for every result on the site.
export type Shown = "good" | "warn" | "bad" | "info" | "failed" | "wait" | "run";
export const WORD: Record<Shown, string> = { good: "Good", warn: "Improve", bad: "Problem", info: "Info", failed: "Couldn't check", wait: "Waiting", run: "Checking" };
const SHAPE: Record<Shown, string> = {
  good: "M3.5 8.5l3 3 6-7", warn: "M8 3v6M8 12.5v.01", bad: "M4 4l8 8M12 4l-8 8", info: "M8 7.5V13M8 3.5v.01", failed: "M4 8h8", wait: "M4 8h.01M8 8h.01M12 8h.01", run: "M8 2.5A5.5 5.5 0 1 1 2.5 8",
};

export function Glyph({ s }: { s: Shown }) {
  return <svg className={`glyph g-${s}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={SHAPE[s]} pathLength={1} /></svg>;
}

export default function State({ s }: { s: Shown }) {
  return <span className={`state ${s}`}><Glyph s={s} />{WORD[s]}</span>;
}
