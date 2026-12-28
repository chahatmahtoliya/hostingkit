// The one result shape every tool returns, on the server or in the browser.
export type Status = "good" | "warn" | "bad" | "info";
/** What a check saw at the site: "Apache", "Cloudflare", "WordPress". */
export type Setup = { server?: string; cdn?: string; app?: string };
export type Option = { name: string; seen?: boolean; steps: string[]; code?: string; codeLabel?: string };
/** What to do about one fault. The texts live in lib/advice.ts. */
export type Fix = {
  why: string; // what it does to visitors or mail
  where?: string; // the place to change it
  steps?: string[];
  options?: Option[]; // the same fix for different servers, best match first
  code?: string;
  codeLabel?: string;
  confirm?: string; // how to know it worked
  guide?: string; // guide id
  tool?: string; // tool id
  optional?: boolean; // nice to have
};
export type Check = { ok: boolean | "warn"; label: string; detail: string; fix?: Fix };
/** One address a visitor may type, and where it takes them. */
export type Trip = { from: string; to: string; hops: number; state: "good" | "warn" | "bad"; note: string };
export type Section = {
  title?: string;
  rows?: string[][];
  table?: { head: string[]; rows: string[][] };
  checks?: Check[];
  list?: string[];
  pre?: string;
  links?: { label: string; href: string }[];
  image?: { src: string; alt: string };
  trips?: Trip[];
};
export type Result = { status: Status; summary: string; sections: Section[]; setup?: Setup; fix?: Fix };
export type CheckInput = [boolean | "warn", string, string?] | null | false;

/** An error whose message is safe and useful to show the visitor. */
export class UserError extends Error {
  status?: number;
  code?: string;
}

export const result = (status: Status, summary: string, ...sections: (Section | null | undefined | false)[]): Result => ({ status, summary, sections: sections.filter(Boolean) as Section[] });
export const rows = (list: ([string, unknown] | null | false)[], title?: string): Section => ({
  title,
  rows: (list.filter(Boolean) as [string, unknown][]).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => [k, String(v)]),
});
export const table = (head: string[], body: unknown[][], title?: string): Section | null => (body.length ? { title, table: { head, rows: body.map((r) => r.map((c) => String(c ?? ""))) } } : null);
export const checks = (list: CheckInput[], title?: string): Section => ({ title, checks: (list.filter(Boolean) as [boolean | "warn", string, string?][]).map(([ok, label, detail]) => ({ ok, label, detail: detail || "" })) });
export const list = (items: unknown[], title?: string): Section | null => (items.length ? { title, list: items.map(String) } : null);
export const pre = (text: string | undefined, title?: string): Section | null => (text ? { title, pre: text } : null);
export const links = (items: [string, string][], title?: string): Section => ({ title, links: items.map(([label, href]) => ({ label, href })) });
/** A check that got no answer. It says nothing about the site, so it isn't a fault. */
export const unanswered = (label: string) => /: couldn't check$/.test(label);
export const worst = (all: CheckInput[]): Status => {
  const list = all.filter((c) => c && !unanswered(c[1]));
  if (!list.length && all.some(Boolean)) return "warn"; // nothing could be checked
  return worstOf(list);
};
const worstOf = (list: CheckInput[]): Status => (list.some((c) => c && c[0] === false) ? "bad" : list.some((c) => c && c[0] === "warn") ? "warn" : "good");
export const ms = (n?: number) => (n === undefined ? undefined : `${Math.round(n)} ms`);
export const bytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)} MB` : n >= 1e3 ? `${(n / 1e3).toFixed(1)} KB` : `${n} B`);
export const day = (d?: string) => (d && !isNaN(+new Date(d)) ? new Date(d).toISOString().slice(0, 10) : undefined);
export const daysUntil = (d: string) => Math.floor((+new Date(d) - Date.now()) / 864e5);
