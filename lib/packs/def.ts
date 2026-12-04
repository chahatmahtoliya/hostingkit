// A tool defined in one place: its page text, its reason, and (for browser tools) its code.
import type { Field, Tool } from "../catalog";
import { UserError, type Result } from "../result";

export type Input = Record<string, string>;
export type Pack = Tool & { why: string; fn?: (input: Input) => Result | Promise<Result> };
type Extra = Partial<Field>;

export const f = (name: string, label: string, placeholder = "", extra: Extra = {}): Field => ({ name, label, placeholder, ...extra });
export const area = (name: string, label: string, placeholder = "", extra: Extra = {}) => f(name, label, placeholder, { type: "textarea", ...extra });
export const sel = (name: string, label: string, options: string[]) => f(name, label, "", { type: "select", options });
export const opt = { optional: true };

/** A browser tool. `text` is [what it does, when to use it, how to read it, why it matters]. */
export const tool = (cat: string, id: string, name: string, inputs: Field[], [what, when, read, why]: [string, string, string, string], fn: Pack["fn"]): Pack =>
  ({ id, cat, run: "local", name, inputs, what, when, read, why, fn });

export const need = (v: string | undefined, what: string) => {
  if (!v || !v.trim()) throw new UserError(`Enter ${what} first.`);
  if (v.length > 500_000) throw new UserError("That is too much text. Use less than 500,000 characters.");
  return v.trim();
};
export const num = (v: string | undefined, what: string, min = 0, max = 1e15) => {
  const n = Number((v || "").replace(/,/g, "").trim() || NaN);
  if (!Number.isFinite(n) || n < min || n > max) throw new UserError(`Enter ${what} as a number${max < 1e15 ? ` from ${min} to ${max}` : ` of ${min} or more`}.`);
  return n;
};
export const money = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const lines = (v: string) => v.replace(/\r\n/g, "\n").split("\n");
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** A full web address, adding https:// when it was left out. */
export const webUrl = (v: string | undefined, what = "a web address") => {
  const s = need(v, what);
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    if (/^https?:$/.test(u.protocol) && u.hostname.includes(".")) return u;
  } catch { /* fall through */ }
  throw new UserError(`Enter ${what} such as https://example.com/page.`);
};
