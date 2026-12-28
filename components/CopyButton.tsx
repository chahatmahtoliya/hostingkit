"use client";
import { useState } from "react";
import { Glyph } from "./State";

export default function CopyButton({ text, name = "Copy", look = "copy" }: { text: string; name?: string; look?: string }) {
  const [label, setLabel] = useState("");
  const say = (s: string) => { setLabel(s); setTimeout(() => setLabel(""), 1600); };
  return <button type="button" className={look} onClick={(e) => { e.currentTarget.style.minWidth = `${e.currentTarget.offsetWidth}px`; /* "Copied" is shorter, and the next button should stay put */ navigator.clipboard.writeText(text).then(() => say("Copied"), () => say("Couldn't copy")); }}>{label === "Copied" && <Glyph s="good" />}<span aria-live="polite">{label || name}</span></button>;
}
