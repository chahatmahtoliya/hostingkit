import { Fragment } from "react";
import Link from "next/link";
import Icon from "./Icon";

export type Row = { href: string; name: string; text?: string; icon?: string };

// Lets a long name such as DNS_PROBE_FINISHED_NXDOMAIN wrap after an underscore.
const breakable = (s: string) => s.split(/(?<=_)/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);

/** A plain ruled list of links. The whole row is the link. */
export default function Rows({ items, two }: { items: Row[]; two?: boolean }) {
  return <ul className={two ? "links two" : "links"}>{items.map((x) => <li key={x.href + x.name}><Link href={x.href} prefetch={false} className={x.icon && "has-icon"}>{x.icon && <Icon name={x.icon} />}<b>{breakable(x.name)}</b>{x.text && <span>{x.text}</span>}</Link></li>)}</ul>;
}
