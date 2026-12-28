// The object drawn at each stop of the route. The a-* parts are the ones lib/journey.ts moves.
const ART: Record<string, React.ReactNode> = {
  name: <><rect x="3" y="11" width="34" height="18" rx="6" fill="#fff" /><path className="a-type" d="M10 20h13" pathLength={1} /><path className="a-caret" d="M28.500 16v8" stroke="var(--link)" /></>,
  dns: <><path d="M20 4v32M14 36h12" /><path className="a-arm" d="M20 7h11l5 4.500-5 4.500H20z" fill="var(--gold)" /><path className="a-arm" d="M20 19H9l-5 4.500L9 28h11z" fill="var(--rose)" /></>,
  server: <><rect x="4" y="5" width="32" height="13" rx="3.500" fill="var(--tint)" /><rect x="4" y="22" width="32" height="13" rx="3.500" fill="var(--tint)" /><path d="M21 11.500h8M21 28.500h8" /><circle className="a-led" cx="11.500" cy="11.500" r="2.600" fill="var(--gold)" strokeWidth="1.600" /><circle className="a-led" cx="11.500" cy="28.500" r="2.600" fill="var(--gold)" strokeWidth="1.600" /></>,
  padlock: <><path className="a-shackle" d="M12 20v-7a8 8 0 0 1 16 0v7" /><rect x="7" y="18" width="26" height="18" rx="4.500" fill="var(--gold)" /><path d="M20 25v4" /></>,
  page: <><rect x="4" y="5" width="32" height="30" rx="4.500" fill="#fff" /><path d="M4 13.500h32" /><path className="a-line" d="M11 21h18" pathLength={1} stroke="var(--link)" /><path className="a-line" d="M11 28h11" pathLength={1} /></>,
  email: <><rect x="3" y="8" width="34" height="25" rx="4.500" fill="var(--rose)" /><path className="a-flap" d="M5 11l15 12 15-12" /></>,
};

export default function StopArt({ id }: { id: string }) {
  return <svg className="art-stop" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ART[id]}</svg>;
}
