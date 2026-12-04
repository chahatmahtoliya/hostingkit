import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>We couldn&apos;t find that page</h1>
      <p><Link href="/tools">Browse the tools</Link> or <Link href="/">go to the home page</Link>.</p>
    </div>
  );
}
