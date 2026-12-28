import Link from "next/link";
import { author } from "@/lib/author";

/** Who wrote a page, when it was last checked, and how. */
export default function Byline({ label, date }: { label: string; date: string }) {
  return <p className="checked">By <Link href={author.path} rel="author" prefetch={false}>{author.name}</Link>. {label} {date}. <Link href="/how-we-check" prefetch={false}>How we check facts</Link></p>;
}
