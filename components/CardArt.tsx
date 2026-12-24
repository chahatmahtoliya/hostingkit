// A small picture for each subject card. Colours come from the card's tone in globals.css:
// p paper, d drawing on paper, h highlight on paper, t tint on paper, o line on the panel, g highlight on the panel.
const lines = (rows: [number, number, number][], cls = "t") => rows.map(([x, y, w]) => <rect key={`${x}-${y}`} className={cls} x={x} y={y} width={w} height="7" rx="3.5" />);

// Each subject keeps one colour wherever it appears.
export const TONE: Record<string, string> = {
  domain: "t-ink", network: "t-sky", web: "t-plum", security: "t-pink", email: "t-plum", seo: "t-pink", social: "t-ink", perf: "t-sky",
  dev: "t-ink", writing: "t-sky", calc: "t-plum", providers: "t-pink", lost: "t-pink",
};

const ART: Record<string, React.ReactNode> = {
  domain: <>
    <rect className="o-line" x="38" y="16" width="50" height="24" rx="12" /><text className="o" x="63" y="33" textAnchor="middle" fontSize="14">.in</text>
    <rect className="o-line" x="152" y="82" width="54" height="24" rx="12" /><text className="o" x="179" y="99" textAnchor="middle" fontSize="14">.org</text>
    <g className="up"><rect className="p" x="22" y="38" width="196" height="46" rx="23" /><circle className="h" cx="46" cy="61" r="11" /><path className="p-line" d="M41 61l4 4 7-8" /><text className="d" x="68" y="68" fontSize="20">yourname<tspan className="h">.com</tspan></text></g>
  </>,
  network: <>
    {[18, 49, 80].map((y, i) => <g key={y}><rect className="p" x="24" y={y} width="98" height="25" rx="6" /><circle className={i === 1 ? "h" : "d"} cx="38" cy={y + 12.5} r="4" /><circle className="t" cx="51" cy={y + 12.5} r="4" /><rect className="t" x="76" y={y + 9} width="36" height="7" rx="3.5" /></g>)}
    <path className="o-line draw" pathLength={1} d="M122 61h20l8-24 14 48 9-24h13" /><circle className="g" cx="200" cy="61" r="13" />
  </>,
  web: <>
    <rect className="p" x="34" y="16" width="172" height="120" rx="10" /><path className="t" d="M34 26a10 10 0 0 1 10-10h152a10 10 0 0 1 10 10v12H34z" />
    {[48, 60, 72].map((x) => <circle key={x} className="d" cx={x} cy="27" r="3.5" />)}
    <g className="up"><text className="d" x="120" y="82" textAnchor="middle" fontSize="36">200</text><rect className="h" x="88" y="93" width="64" height="7" rx="3.5" /></g>
  </>,
  lost: <>
    <rect className="p" x="34" y="16" width="172" height="120" rx="10" /><path className="t" d="M34 26a10 10 0 0 1 10-10h152a10 10 0 0 1 10 10v12H34z" />
    {[48, 60, 72].map((x) => <circle key={x} className="d" cx={x} cy="27" r="3.5" />)}
    <g className="up"><text className="d" x="120" y="82" textAnchor="middle" fontSize="36">404</text><rect className="h" x="88" y="93" width="64" height="7" rx="3.5" /></g>
  </>,
  security: <>
    <path className="o-line thick up" d="M100 52V38a20 20 0 0 1 40 0v14" /><rect className="p" x="82" y="50" width="76" height="58" rx="12" /><circle className="h" cx="120" cy="74" r="8" /><path className="h" d="M116 76h8l3 18h-14z" />
    {[26, 42, 58].map((x) => <circle key={x} className="g" cx={x} cy="79" r="5" />)}{[182, 198, 214].map((x) => <circle key={x} className="g" cx={x} cy="79" r="5" />)}
  </>,
  email: <>
    <path className="o" opacity=".28" d="M62 56l58-38 58 38v52H62z" />
    <g className="up"><rect className="p" x="76" y="18" width="88" height="70" rx="6" />{lines([[88, 32, 44], [88, 46, 62]])}<circle className="h" cx="150" cy="32" r="8" /></g>
    <path className="p" d="M62 56l58 34 58-34v48a8 8 0 0 1-8 8H70a8 8 0 0 1-8-8z" /><path className="d-line" d="M62 58l58 33 58-33" />
  </>,
  seo: <>
    <rect className="p" x="30" y="14" width="180" height="30" rx="15" /><circle className="d-line" cx="48" cy="28" r="6" /><path className="d-line" d="M52.5 32.500l5 5" />{lines([[68, 25.5, 74]])}
    <g className="up"><rect className="p" x="30" y="54" width="180" height="50" rx="8" /><rect className="h" x="44" y="65" width="96" height="9" rx="4.5" />{lines([[44, 82, 138]])}<text className="h" x="194" y="77" textAnchor="middle" fontSize="16">1</text></g>
    <rect className="p" opacity=".45" x="30" y="112" width="180" height="20" rx="8" />
  </>,
  social: <>
    <path className="p" d="M40 16h118a12 12 0 0 1 12 12v46a12 12 0 0 1-12 12H76L56 104V86H40a12 12 0 0 1-12-12V28a12 12 0 0 1 12-12z" /><circle className="t" cx="50" cy="38" r="11" />{lines([[70, 30, 46], [70, 43, 80], [40, 62, 110]])}
    <g className="up"><circle className="g" cx="186" cy="76" r="25" /><path className="on-g" d="M186 89c-9-6-14-11-14-17a7.5 7.5 0 0 1 14-4 7.5 7.5 0 0 1 14 4c0 6-5 11-14 17z" /></g>
  </>,
  perf: <>
    <path className="o-line fat" opacity=".25" d="M58 100a62 62 0 0 1 124 0" /><path className="g-line fat draw" pathLength={1} d="M58 100a62 62 0 0 1 104-46" />
    <g className="needle"><path className="p" d="M115 98l43-36-34 45z" /></g><circle className="p" cx="120" cy="100" r="11" /><circle className="h" cx="120" cy="100" r="4" />
  </>,
  dev: <>
    <rect className="p" x="30" y="16" width="180" height="120" rx="10" /><text className="h" x="44" y="50" fontSize="26">{"{"}</text><text className="h" x="44" y="108" fontSize="26">{"}"}</text>
    <g className="up"><rect className="d" x="66" y="36" width="42" height="8" rx="4" /><rect className="t" x="116" y="36" width="66" height="8" rx="4" /><rect className="d" x="66" y="56" width="28" height="8" rx="4" /><rect className="h" x="102" y="56" width="48" height="8" rx="4" /><rect className="d" x="66" y="76" width="54" height="8" rx="4" /><rect className="t" x="128" y="76" width="34" height="8" rx="4" /></g>
  </>,
  writing: <>
    <rect className="p" x="50" y="14" width="140" height="122" rx="8" /><text className="d" x="64" y="56" fontSize="36">Aa</text>{lines([[122, 32, 52], [122, 46, 40], [64, 72, 110], [64, 102, 84]])}<rect className="h" x="64" y="87" width="62" height="7" rx="3.5" />
    <g className="up"><path className="g" d="M196 36l14 14-50 50-19 5 5-19z" /><path className="d" d="M146 86l-5 19 19-5z" /></g>
  </>,
  calc: <>
    <rect className="p" x="70" y="10" width="100" height="126" rx="12" /><rect className="d" x="82" y="22" width="76" height="30" rx="6" /><text x="150" y="43" textAnchor="end" fontSize="18" fill="#fff">18%</text>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} className={i === 3 ? "h up" : "t"} x={82 + (i % 4) * 20} y={62 + Math.floor(i / 4) * 22} width="16" height="16" rx="4" />)}
    <path className="g-line" d="M30 62h20M40 52v20M192 54h20M192 68h20" />
  </>,
  providers: <>
    {[26, 164].map((x) => <g key={x}><rect className="p" opacity=".55" x={x} y="38" width="50" height="90" rx="8" />{lines([[x + 10, 52, 30], [x + 10, 68, 22], [x + 10, 84, 26]])}</g>)}
    <g className="up"><rect className="p" x="84" y="16" width="72" height="116" rx="10" /><circle className="h" cx="120" cy="42" r="14" /><path className="p-line" d="M113 42l5 5 9-10" />{lines([[98, 68, 44], [98, 84, 32], [98, 100, 40]])}</g>
  </>,
};

export default function CardArt({ name }: { name: string }) {
  return <svg className="art" viewBox="0 0 240 120" aria-hidden="true">{ART[name]}</svg>;
}
