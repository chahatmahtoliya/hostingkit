/** The home picture: a healthy site with its checks around it. Uses the same colour classes as CardArt. */
export default function HeroArt() {
  return (
    <svg className="hero-art art" viewBox="0 0 460 380" aria-hidden="true">
      <circle cx="238" cy="196" r="172" fill="#7d2f65" />
      <rect className="p" x="66" y="66" width="330" height="244" rx="18" />
      <path d="M66 84a18 18 0 0 1 18-18h294a18 18 0 0 1 18 18v28H66z" fill="#e3b4d3" />
      {[88, 106, 124].map((x) => <circle key={x} className="h" cx={x} cy="89" r="5" />)}
      <rect className="p" x="146" y="77" width="190" height="24" rx="12" /><text className="d" x="162" y="94" fontSize="14">yourname<tspan className="h">.com</tspan></text>
      <rect className="t" x="88" y="132" width="286" height="98" rx="10" />
      <circle className="m" cx="318" cy="164" r="17" /><path className="h" d="M88 220l62-56 48 42 34-26 60 50H98a10 10 0 0 1-10-10z" /><path className="d" d="M212 230l66-44 96 34a10 10 0 0 1-10 10z" />
      <rect className="d" x="88" y="248" width="128" height="13" rx="6.5" /><rect className="t" x="88" y="272" width="186" height="9" rx="4.5" /><rect className="t" x="88" y="288" width="142" height="9" rx="4.5" />
      <g className="float"><rect className="d" x="298" y="238" width="146" height="104" rx="18" /><path d="M328 314a43 43 0 0 1 86 0" fill="none" stroke="#5b4664" strokeWidth="12" strokeLinecap="round" /><path d="M328 314a43 43 0 0 1 68-35" fill="none" stroke="#ffc83d" strokeWidth="12" strokeLinecap="round" /><path className="p" d="M367 312l27-25-20 31z" /><circle className="p" cx="371" cy="315" r="7" /></g>
      <g className="float b"><rect className="m" x="14" y="150" width="92" height="98" rx="20" /><path className="d-line" style={{ strokeWidth: 7 }} d="M46 192v-9a14 14 0 0 1 28 0v9" /><rect className="d" x="38" y="191" width="44" height="34" rx="8" /><circle className="m" cx="60" cy="208" r="5" /></g>
      <g className="float c"><rect x="318" y="24" width="116" height="78" rx="16" fill="#eadfee" /><path className="p" d="M340 42h72v42h-72z" /><path className="d-line" d="M340 42l36 24 36-24v42h-72z" /><circle cx="424" cy="32" r="17" fill="#17693a" /><path className="p-line" d="M416 32l6 6 10-12" /></g>
    </svg>
  );
}
