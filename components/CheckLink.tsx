"use client";
import { useRouter } from "next/navigation";
import { recognise } from "@/lib/recognise";

/** On the search page, offers to check a domain or address that was typed there. */
export default function CheckLink({ value }: { value: string }) {
  const router = useRouter();
  const match = recognise(value);
  if (!match) return null;
  const go = () => {
    try { sessionStorage.setItem("check", value); } catch { /* storage blocked: the home page opens empty */ }
    router.push("/");
  };
  return <div className="offer"><p>That looks like {match.kind}.</p><button type="button" className="btn" onClick={go}>{match.checks.length === 1 ? "Run the check" : `Run ${match.checks.length} checks on it`}</button></div>;
}
