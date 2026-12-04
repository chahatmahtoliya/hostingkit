import Link from "next/link";
import { brand } from "@/lib/data";

export default function Logo() {
  return (
    <Link className="logo" href="/">
      <span className="logo-mark" aria-hidden="true"><i /><i /><i /></span>
      {brand}
    </Link>
  );
}
