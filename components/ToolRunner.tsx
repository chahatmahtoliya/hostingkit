"use client";
import { useEffect, useRef, useState } from "react";
import { toolById } from "@/lib/catalog";
import { runTool, errorText } from "@/lib/run";
import type { Result } from "@/lib/result";
import ResultView from "./ResultView";

// The button says what it will do.
function buttonLabel(id: string, name: string) {
  if (id === "uuid" || id.endsWith("-generator") || name.endsWith("Generator")) return "Generate";
  if (/calculator/i.test(name) || id === "sizer") return "Calculate";
  if (/converter|formatter|splitter|sorter|cleaner|remover|joiner|builder|to /i.test(name)) return "Convert";
  return "Run check";
}

export default function ToolRunner({ id }: { id: string }) {
  const tool = toolById(id)!;
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("prefill") || "null") as { id: string; field: string; value: string } | null;
      if (saved?.id !== id) return;
      const el = formRef.current?.elements.namedItem(saved.field) as HTMLInputElement | null;
      if (el) el.value = saved.value;
      // Left in place briefly so a repeated effect in development still finds it.
      const timer = setTimeout(() => sessionStorage.removeItem("prefill"), 500);
      return () => clearTimeout(timer);
    } catch { /* storage blocked */ }
  }, [id]);

  async function submit(form: HTMLFormElement) {
    const input = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)]));
    const empty = tool.inputs.find((f) => !f.optional && f.type !== "select" && !input[f.name]?.trim());
    setData(null);
    setError("");
    if (empty) {
      setError(`Fill in “${empty.label}” first.`);
      (form.elements.namedItem(empty.name) as HTMLElement | null)?.focus();
      return;
    }
    const mine = ++run.current;
    setBusy(true);
    try {
      const out = await runTool(id, input);
      if (mine === run.current) setData(out);
    } catch (e) {
      if (mine === run.current) setError(errorText(e));
    } finally {
      if (mine === run.current) setBusy(false);
    }
  }

  return (
    <div data-clarity-mask="true">
      <form ref={formRef} className="tool" noValidate onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget); }}>
        <div className="inputs">
          {tool.inputs.map((f) => (
            <label key={f.name} className={`field${f.type === "textarea" ? " wide" : ""}`}>
              {f.label}
              {f.type === "textarea" ? <textarea name={f.name} rows={9} placeholder={f.placeholder} spellCheck={false} />
                : f.type === "select" ? <select name={f.name} defaultValue={f.options![0]}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                : <input name={f.name} type={f.type || "text"} placeholder={f.placeholder} defaultValue={f.value} autoComplete={f.type === "password" ? "new-password" : "off"} autoCapitalize="off" spellCheck={false} />}
            </label>
          ))}
        </div>
        <button className="btn run" type="submit" disabled={busy}>{busy ? "Working…" : buttonLabel(tool.id, tool.name)}</button>
      </form>
      <div aria-live="polite">
        {busy && <p className="loading">Working. Some checks take up to a minute.</p>}
        {error && <p className="verdict bad" role="alert">{error}</p>}
        {data && <ResultView data={data} />}
      </div>
    </div>
  );
}
