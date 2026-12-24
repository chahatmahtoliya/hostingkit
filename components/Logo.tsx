import Link from "next/link";
import { brand } from "@/lib/data";

// Two stops on the route: where you start, and a site that checks out.
export default function Logo() {
  return (
    <Link className="logo" href="/">
      <svg className="logo-mark" viewBox="0 0 40 24" aria-hidden="true">
        <path d="M11 12h9" stroke="currentColor" strokeWidth="3" />
        <circle cx="6" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle className="logo-stop" cx="28" cy="12" r="11" />
        <path className="logo-tick" d="M23 12.4l3.6 3.6 6.4-7.4" fill="none" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {brand}
    </Link>
  );
}
