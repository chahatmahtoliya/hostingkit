import { result, rows, table, pre, UserError } from "../result";
import { tool, area, f, sel, opt, need, num, lines, type Pack, type Input } from "./def";

const t = (id: string, name: string, inputs: Parameters<typeof tool>[3], text: Parameters<typeof tool>[4], fn: Parameters<typeof tool>[5]) => tool("writing", id, name, inputs, text, fn);
const box = () => area("text", "Your text", "Paste it here");
const out = (summary: string, text: string) => result("good", summary, text ? pre(text, "Result") : null);
// Keep leading and trailing spaces of lines: need() would trim them.
const raw = ({ text }: Input) => { need(text, "some text"); return text.replace(/\r\n/g, "\n"); };
const title = (s: string) => s.toLowerCase().replace(/(^|[\s([{"“-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat".split(" ");

export const textPack: Pack[] = [
  t("case-converter", "Text Case Converter", [box(), sel("style", "Change to", ["Sentence case", "Title Case", "lower case", "UPPER CASE", "camelCase", "snake_case", "kebab-case"])],
    ["Changes capital letters in text.", "When text arrives in all capitals, or code names need a style.", "Check names and short forms afterwards; they may need capitals back.", "Retyping to fix capitals is slow and adds mistakes."],
    (i) => {
      const s = raw(i), words = () => s.match(/[\p{Lu}]?[\p{Ll}\p{M}\p{N}]+|[\p{Lu}]+(?![\p{Ll}])|[\p{Lo}\p{M}]+/gu) || [];
      const made: Record<string, () => string> = {
        "Sentence case": () => s.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()),
        "Title Case": () => title(s), "lower case": () => s.toLowerCase(), "UPPER CASE": () => s.toUpperCase(),
        camelCase: () => words().map((w, n) => (n ? title(w) : w.toLowerCase())).join(""),
        snake_case: () => words().join("_").toLowerCase(), "kebab-case": () => words().join("-").toLowerCase(),
      };
      return out(`Changed to ${i.style}.`, made[i.style]());
    }),

  t("remove-duplicate-lines", "Remove Duplicate Lines", [area("text", "Lines", "one\ntwo\none"), sel("match", "Treat different capitals as", ["The same line", "Different lines"])],
    ["Deletes repeated lines and keeps the first of each.", "Cleaning email lists, keywords or addresses.", "Spaces at the start and end of lines are ignored when comparing.", "Duplicates cause double emails and wrong counts."],
    (i) => {
      const all = lines(raw(i)).map((l) => l.trim()).filter(Boolean), seen = new Set<string>();
      const kept = all.filter((l) => { const k = i.match === "Different lines" ? l : l.toLowerCase(); return seen.has(k) ? false : (seen.add(k), true); });
      return out(`${all.length - kept.length} repeated line${all.length - kept.length === 1 ? "" : "s"} removed; ${kept.length} left.`, kept.join("\n"));
    }),

  t("sort-lines", "Line Sorter", [area("text", "Lines", "banana\napple\ncherry"), sel("order", "Order", ["A to Z", "Z to A", "Shortest first", "Shuffle", "Reverse"])],
    ["Puts a list in order, or shuffles it.", "Organising names, keywords or entries.", "Numbers inside text are sorted by value, so 2 comes before 10.", "A sorted list makes gaps and repeats easy to see."],
    (i) => {
      const a = lines(raw(i)).filter((l) => l.trim()), cmp = new Intl.Collator("en", { numeric: true, sensitivity: "base" }).compare;
      if (i.order === "A to Z") a.sort(cmp);
      else if (i.order === "Z to A") a.sort((x, y) => cmp(y, x));
      else if (i.order === "Shortest first") a.sort((x, y) => x.length - y.length);
      else if (i.order === "Reverse") a.reverse();
      else for (let n = a.length - 1; n > 0; n--) { const j = Math.floor(Math.random() * (n + 1)); [a[n], a[j]] = [a[j], a[n]]; }
      return out(`${a.length} lines.`, a.join("\n"));
    }),

  t("find-replace", "Find and Replace", [box(), f("find", "Find", "colour"), f("replace", "Replace with (empty removes it)", "color", opt)],
    ["Swaps every copy of a word or phrase.", "Updating a name or price across a long text.", "Matching is exact, including capital letters.", "Changing by hand almost always misses one."],
    (i) => {
      const s = raw(i);
      if (!i.find) throw new UserError("Enter what to find first.");
      const parts = s.split(i.find);
      return result(parts.length > 1 ? "good" : "info", parts.length > 1 ? `Replaced ${parts.length - 1} time${parts.length === 2 ? "" : "s"}.` : "That text wasn't found.", pre(parts.join(i.replace || ""), "Result"));
    }),

  t("whitespace-cleaner", "Extra Space Remover", [box(), sel("empty", "Empty lines", ["Keep one", "Remove all"])],
    ["Removes doubled spaces and extra empty lines.", "After copying from PDFs, emails or web pages.", "Indentation at the start of lines is removed too, so don't use it on code.", "Stray spaces make published text look uneven and can break imports."],
    (i) => {
      const before = raw(i);
      const after = lines(before).map((l) => l.replace(/[^\S\n]+/g, " ").trim()).join("\n").replace(/\n{2,}/g, i.empty === "Remove all" ? "\n" : "\n\n").trim();
      return out(`${before.length - after.length} extra characters removed.`, after);
    }),

  t("invisible-character-cleaner", "Hidden Character Cleaner", [box()],
    ["Finds and removes invisible characters and curly quotes.", "When pasted text, code or a password behaves strangely.", "Some invisible characters are needed in a few languages and emoji; check those afterwards.", "A character you can't see can break code, links and search."],
    (i) => {
      const s = raw(i);
      const hidden = s.match(/[­​-‏‪-‮⁠⁦-⁩﻿]/g)?.length || 0;
      const spaces = s.match(/[  -  　]/g)?.length || 0, quotes = s.match(/[‘’“”]/g)?.length || 0;
      const clean = s.replace(/[­​‎‏‪-‮⁠⁦-⁩﻿]/g, "").replace(/[  -  　]/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
      return result(hidden || spaces ? "warn" : "good", hidden || spaces || quotes ? "Unusual characters found and cleaned." : "No hidden characters found.", rows([["Invisible characters", hidden], ["Unusual spaces", spaces], ["Curly quotes", quotes]]), pre(clean, "Cleaned text"));
    }),

  t("url-extractor", "Link Extractor from Text", [area("text", "Text containing links", "See https://example.com and https://example.org/page.")],
    ["Pulls every web address out of a block of text.", "From emails, documents or logs.", "Only addresses starting with http or https are collected.", "Copying links one by one is slow and misses some."],
    (i) => {
      const found = [...new Set((raw(i).match(/https?:\/\/[^\s<>"'`]+/gi) || []).map((u) => u.replace(/[.,;:!?)\]}]+$/, "")))];
      return result(found.length ? "good" : "info", found.length ? `${found.length} different link${found.length === 1 ? "" : "s"} found.` : "No links found.", pre(found.join("\n"), "Links"));
    }),

  t("lorem-generator", "Placeholder Text Generator", [f("count", "How many paragraphs", "3", { value: "3", type: "number" })],
    ["Makes dummy text to fill a design.", "While laying out a page before the real words exist.", "Replace every bit of it before the site goes live.", "It lets you judge layout without arguing about wording."],
    ({ count }) => {
      const n = Math.floor(num(count, "the number of paragraphs", 1, 30));
      const para = (p: number) => Array.from({ length: 4 }, (_, s) => { const w = Array.from({ length: 8 + ((p + s) % 5) }, (_, k) => LOREM[(p * 17 + s * 11 + k) % LOREM.length]); return `${title(w[0])} ${w.slice(1).join(" ")}.`; }).join(" ");
      return out(`${n} paragraph${n === 1 ? "" : "s"} of placeholder text.`, Array.from({ length: n }, (_, p) => para(p)).join("\n\n"));
    }),

  t("line-joiner", "List Joiner and Splitter", [area("text", "Text", "apple\nbanana\ncherry"), sel("mode", "What to do", ["Lines to comma list", "Comma list to lines", "Number each line", "Quote each line for code"])],
    ["Converts between lists on separate lines and comma lists.", "Moving data between spreadsheets, forms and code.", "Empty entries are dropped.", "Reformatting a long list by hand takes ages and invites typos."],
    (i) => {
      const s = raw(i), a = (i.mode === "Comma list to lines" ? s.split(/[,\n]/) : lines(s)).map((x) => x.trim()).filter(Boolean);
      const text = i.mode === "Lines to comma list" ? a.join(", ") : i.mode === "Comma list to lines" ? a.join("\n") : i.mode === "Number each line" ? a.map((x, n) => `${n + 1}. ${x}`).join("\n") : a.map((x) => JSON.stringify(x)).join(",\n");
      return out(`${a.length} items.`, text);
    }),

  t("strip-html", "HTML to Plain Text", [area("text", "HTML", "<h1>Hello</h1><p>World &amp; friends</p>")],
    ["Removes HTML tags and leaves the words.", "When you need the text from a web page's code.", "Layout such as tables is lost. This is not a safety filter for untrusted HTML.", "It saves deleting tags by hand when reusing content."],
    (i) => {
      const text = raw(i).replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<\/?(p|div|h[1-6]|li|ul|ol|br|tr|section|article)\b[^>]*>/gi, "\n").replace(/<\/?[a-z][^>]*>/gi, "")
        .replace(/&(nbsp|lt|gt|quot|#39|apos|amp);/g, (_, e) => ({ nbsp: " ", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", amp: "&" })[e as string]!).split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
      return out(`${text.length} characters of text.`, text);
    }),

  t("list-compare", "Compare Two Lists", [area("first", "First list, one per line", "a@x.com\nb@x.com"), area("second", "Second list, one per line", "b@x.com\nc@x.com")],
    ["Shows what is in both lists and what is only in one.", "Comparing email lists, domains or file names.", "Capital letters and surrounding spaces are ignored.", "It finds who is missing without checking line by line."],
    ({ first, second }) => {
      const read = (v: string, w: string) => new Map(lines(need(v, w)).map((l) => l.trim()).filter(Boolean).map((l) => [l.toLowerCase(), l]));
      const a = read(first, "the first list"), b = read(second, "the second list");
      const both = [...a].filter(([k]) => b.has(k)).map((x) => x[1]), onlyA = [...a].filter(([k]) => !b.has(k)).map((x) => x[1]), onlyB = [...b].filter(([k]) => !a.has(k)).map((x) => x[1]);
      return result("info", `${both.length} in both, ${onlyA.length} only in the first, ${onlyB.length} only in the second.`, table(["Where", "Count"], [["Both", both.length], ["Only first", onlyA.length], ["Only second", onlyB.length]]), pre(both.join("\n"), "In both"), pre(onlyA.join("\n"), "Only in the first"), pre(onlyB.join("\n"), "Only in the second"));
    }),
];
