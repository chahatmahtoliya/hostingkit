import Link from "next/link";
import { brand } from "@/lib/data";

// An H whose crossbar is a tick. The same drawing is in scripts/render-brand.mjs, which makes the icon files.
export default function Logo() {
  return (
    <Link className="logo" href="/">
      <svg className="logo-mark" viewBox="0 0 36 42" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4v34M32 4v34" stroke="currentColor" strokeWidth="8" />
        <path className="logo-tick" d="M4 22l9 9 19-20" strokeWidth="7" />
      </svg>
      {brand}
    </Link>
  );
}
