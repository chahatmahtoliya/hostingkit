import Link from "next/link";
import Icon from "./Icon";

export type Row = { href: string; name: string; text?: string; icon?: string };

/** A plain ruled list of links. The whole row is the link. */
export default function Rows({ items, two }: { items: Row[]; two?: boolean }) {
  return <ul className={two ? "links two" : "links"}>{items.map((x) => <li key={x.href + x.name}><Link href={x.href} prefetch={false} className={x.icon && "has-icon"}>{x.icon && <Icon name={x.icon} />}<b>{x.name}</b>{x.text && <span>{x.text}</span>}</Link></li>)}</ul>;
}
