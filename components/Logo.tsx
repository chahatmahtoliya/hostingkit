import Link from "next/link";
import { brand } from "@/lib/data";

// A blue tile with a tick: the site checks out.
export default function Logo() {
  return (
    <Link className="logo" href="/">
      <svg className="logo-mark" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#3554f5" />
        <path d="M8 14.5l4 4 8-9" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {brand}
    </Link>
  );
}
