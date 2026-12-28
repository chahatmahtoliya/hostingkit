import { siteUrl } from "./site";
import { toolById } from "./catalog";
import { unanswered, type Fix, type Result } from "./result";

export type Fault = { ok: false | "warn"; label: string; detail: string; fix?: Fix };
export const urgency = (f: Fault) => (f.ok === false ? 0 : unanswered(f.label) ? 3 : f.fix?.optional ? 2 : 1);
export const URGENCY = ["Fix first", "Worth fixing", "Optional", "No answer"];

/** Every fault in a result, most urgent first. A bad result with no failed line counts as one. */
export function faultsOf(data: Result): Fault[] {
  const bad = data.sections.flatMap((s) => s.checks ?? []).filter((c) => c.ok !== true) as Fault[];
  if (!bad.length && data.fix) return [{ ok: data.status === "bad" ? false : "warn", label: "", detail: "", fix: data.fix }];
  return [...bad].sort((a, b) => urgency(a) - urgency(b));
}

/** Plain text to paste into an email or a support ticket. */
export function reportText(tool: string, data: Result, when: Date) {
  const lines = [data.summary, `${toolById(tool)!.name}, checked ${when.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`, ""];
  faultsOf(data).forEach((f, i) => {
    lines.push(`${i + 1}. ${f.label || data.summary} (${URGENCY[urgency(f)].toLowerCase()})`);
    if (f.detail) lines.push(`   Seen: ${f.detail}`);
    if (f.fix) {
      const o = f.fix.options?.[0];
      lines.push(`   Why: ${f.fix.why}`);
      if (f.fix.where) lines.push(`   Where: ${f.fix.where}`);
      for (const s of [...(f.fix.steps ?? []), ...(o ? [`${o.name}:`, ...o.steps] : [])]) lines.push(`   - ${s}`);
      const code = o?.code ?? f.fix.code;
      if (code) lines.push("", ...code.split("\n").map((l) => `     ${l}`));
      if (f.fix.confirm) lines.push(`   After: ${f.fix.confirm}`);
    }
    lines.push("");
  });
  const trips = data.sections.flatMap((s) => s.trips ?? []);
  if (trips.length) lines.push("Address test:", ...trips.map((t) => `   ${t.from} > ${t.to || "no page"} (${t.note.toLowerCase()})`), "");
  const fine = data.sections.flatMap((s) => s.checks ?? []).filter((c) => c.ok === true);
  if (fine.length) lines.push("Already fine:", ...fine.map((c) => `   ${c.label}${c.detail ? `: ${c.detail}` : ""}`), "");
  lines.push(`${siteUrl}/tools/${tool}`);
  return lines.join("\n");
}
