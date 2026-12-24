"use client";
import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  const say = (s: string) => { setLabel(s); setTimeout(() => setLabel("Copy"), 1600); };
  return <button type="button" className="copy" onClick={() => navigator.clipboard.writeText(text).then(() => say("Copied"), () => say("Couldn't copy"))}><span aria-live="polite">{label}</span></button>;
}
