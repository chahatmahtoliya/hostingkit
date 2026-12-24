import CardArt from "./CardArt";

/** The coloured top of an inner page, with the picture of its subject. */
export default function PageHead({ art, title, lede, before, children }: { art: string; title: React.ReactNode; lede?: string; before?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="page-head t-sky">
      <div className="wrap">
        <div className="page-head-text">{before}<h1>{title}</h1>{lede && <p className="lede">{lede}</p>}{children}</div>
        <CardArt name={art} />
      </div>
    </header>
  );
}
