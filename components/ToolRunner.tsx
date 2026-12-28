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
  if (/validator \/ formatter/i.test(name)) return "Validate and format";
  if (/validator|checker|tester/i.test(name)) return "Run check";
  if (/converter|formatter|splitter|sorter|cleaner|remover|joiner|builder|to /i.test(name)) return "Convert";
  return "Run check";
}

export default function ToolRunner({ id }: { id: string }) {
  const tool = toolById(id)!;
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState("");
  const hasTextarea = tool.inputs.some((f) => f.type === "textarea");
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
    // The button stays clickable while busy, so a second press is ignored here.
    if (busy) return;
    const input = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)]));
    const empty = tool.inputs.find((f) => !f.optional && f.type !== "select" && !input[f.name]?.trim());
    setData(null);
    setError("");
    setMissing(empty?.name ?? "");
    if (empty) {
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
      {/* "dialog" does nothing by itself, so a press before the page is ready never puts the input in the address. */}
      <form ref={formRef} method="dialog" className={tool.inputs.length === 1 && !hasTextarea ? "tool one" : "tool"} noValidate onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget); }}
        onInput={(e) => { if ((e.target as HTMLInputElement).name === missing) setMissing(""); }}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.currentTarget.requestSubmit(); } }}>
        <div className="inputs">
          {tool.inputs.map((f) => {
            const invalid = missing === f.name;
            const aria = invalid ? { "aria-invalid": true, "aria-describedby": `${f.name}-error` } : {};
            return (
              <div key={f.name} className={f.type === "textarea" ? "field wide" : undefined}>
                <label className="field">
                  {f.label}
                  {f.type === "textarea" ? <textarea name={f.name} rows={9} placeholder={f.placeholder} spellCheck={false} {...aria} />
                    : f.type === "select" ? <select name={f.name} defaultValue={f.options![0]}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                    : <input name={f.name} type={f.type || "text"} placeholder={f.placeholder} defaultValue={f.value} autoComplete={f.type === "password" ? "new-password" : "off"} autoCapitalize="off" spellCheck={false} {...aria} />}
                </label>
                {invalid && <p id={`${f.name}-error`} className="field-error" role="alert">Fill in “{f.label}” to continue.</p>}
              </div>
            );
          })}
        </div>
        <div className="run-row">
          <button className="btn go" type="submit" aria-busy={busy}>{busy ? "Working…" : buttonLabel(tool.id, tool.name)}</button>
          {hasTextarea && <small>or press <kbd>Ctrl</kbd> <kbd>Enter</kbd></small>}
        </div>
      </form>
      <div aria-live="polite">
        {busy && <div className="loading"><span className="trek" aria-hidden="true"><i /></span><p>Working. Some checks take up to a minute.</p></div>}
        {error && <div className="verdict failed" role="alert"><p>{error}</p></div>}
        {data && <ResultView data={data} tool={id} onAgain={() => formRef.current?.requestSubmit()} />}
      </div>
    </div>
  );
}
