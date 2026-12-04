import { result, rows, table, checks, pre, UserError } from "../result";
import { tool, f, area, sel, opt, need, num, lines, escapeHtml, webUrl, type Pack } from "./def";

const t = (id: string, name: string, inputs: Parameters<typeof tool>[3], text: Parameters<typeof tool>[4], fn: Parameters<typeof tool>[5]) => tool("dev", id, name, inputs, text, fn);
const out = (summary: string, text: string, title = "Result") => result("good", summary, pre(text, title));
const json = (v: string) => { try { return JSON.parse(need(v, "some JSON")) as unknown; } catch (e) { if (e instanceof UserError) throw e; throw new UserError(`That isn't valid JSON: ${(e as Error).message}`); } };
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Rows of cells from CSV, handling quoted commas, quotes and new lines. */
export function parseCsv(text: string, sep = ",") {
  const all: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"' && !cell) quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); all.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (quoted) throw new UserError("A quoted value is never closed.");
  if (cell || row.length) { row.push(cell); all.push(row); }
  return all;
}

function toTypes(value: unknown): string {
  const done: string[] = [], used = new Set<string>();
  const name = (k: string) => {
    const base = (k.match(/[A-Za-z0-9]+/g) || ["Item"]).map((w) => w[0].toUpperCase() + w.slice(1)).join("").replace(/^(\d)/, "T$1");
    let n = base, i = 2;
    while (used.has(n)) n = `${base}${i++}`;
    used.add(n);
    return n;
  };
  const key = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
  function typeOf(v: unknown, k: string, depth: number): string {
    if (depth > 20) return "unknown";
    if (v === null) return "null";
    if (Array.isArray(v)) {
      if (!v.length) return "unknown[]";
      // Objects in a list are merged into one type; fields not in all of them become optional.
      if (v.every(isObject)) return `${shape(v, k.replace(/s$/, "") || "Item", depth)}[]`;
      const kinds = [...new Set(v.map((x) => typeOf(x, k, depth + 1)))];
      return kinds.length > 1 ? `(${kinds.join(" | ")})[]` : `${kinds[0]}[]`;
    }
    if (isObject(v)) return shape([v], k, depth);
    return typeof v;
  }
  function shape(objects: Record<string, unknown>[], k: string, depth: number) {
    const n = name(k), keys = [...new Set(objects.flatMap(Object.keys))];
    const body = keys.map((p) => {
      const present = objects.filter((o) => Object.hasOwn(o, p));
      const kinds = [...new Set(present.map((o) => typeOf(o[p], p, depth + 1)))];
      return `  ${key(p)}${present.length < objects.length ? "?" : ""}: ${kinds.join(" | ")};`;
    });
    done.push(`export interface ${n} {\n${body.join("\n")}\n}`);
    return n;
  }
  const top = typeOf(value, "Root", 0);
  if (top !== "Root") done.push(`export type Data = ${top};`);
  return done.reverse().join("\n\n");
}

const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, "0");
function color(v: string): [number, number, number] {
  const s = need(v, "a colour").toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) { const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]; return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]; }
  m = s.match(/^rgb\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)$/);
  if (m && m.slice(1).every((n) => +n <= 255)) return [+m[1], +m[2], +m[3]];
  throw new UserError("Enter a colour such as #1a73e8 or rgb(26, 115, 232).");
}
function hsl([r, g, b]: number[]) {
  const [x, y, z] = [r / 255, g / 255, b / 255], max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return `hsl(${Math.round(h * 60)}, ${Math.round((d ? d / (1 - Math.abs(2 * l - 1)) : 0) * 100)}%, ${Math.round(l * 100)}%)`;
}
const luminance = (rgb: number[]) => rgb.map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);

const CODES: Record<number, [string, string]> = {
  100: ["Continue", "Keep sending the request."], 101: ["Switching protocols", "Changing to another protocol, such as WebSocket."],
  200: ["OK", "It worked."], 201: ["Created", "Something new was made."], 202: ["Accepted", "Received; the work isn't finished yet."], 204: ["No content", "It worked, with nothing to send back."], 206: ["Partial content", "Part of a file was sent."],
  301: ["Moved permanently", "The page has a new address for good."], 302: ["Found", "Temporarily somewhere else."], 303: ["See other", "Look at another address for the result."], 304: ["Not modified", "Your saved copy is still current."], 307: ["Temporary redirect", "Temporarily elsewhere; same method."], 308: ["Permanent redirect", "Moved for good; same method."],
  400: ["Bad request", "The server couldn't understand what was sent."], 401: ["Unauthorized", "Sign-in is needed."], 403: ["Forbidden", "You are not allowed."], 404: ["Not found", "Nothing is at that address."], 405: ["Method not allowed", "That action isn't accepted here."], 408: ["Request timeout", "The request took too long to arrive."], 409: ["Conflict", "It clashes with the current state."], 410: ["Gone", "Removed for good."], 413: ["Content too large", "The upload is too big."], 415: ["Unsupported media type", "That format isn't accepted."], 422: ["Unprocessable content", "Understood, but the values are invalid."], 429: ["Too many requests", "You are being rate limited."],
  500: ["Internal server error", "The server's own code failed."], 501: ["Not implemented", "The server can't do that."], 502: ["Bad gateway", "A server behind this one gave a bad reply."], 503: ["Service unavailable", "Overloaded or under maintenance."], 504: ["Gateway timeout", "A server behind this one was too slow."], 520: ["Unknown error (Cloudflare)", "Your server sent something unexpected."], 521: ["Web server is down (Cloudflare)", "Cloudflare couldn't connect to your server."], 522: ["Connection timed out (Cloudflare)", "Your server didn't respond in time."], 524: ["A timeout occurred (Cloudflare)", "Your server connected but replied too slowly."], 525: ["SSL handshake failed (Cloudflare)", "The secure connection to your server failed."], 526: ["Invalid SSL certificate (Cloudflare)", "Your server's certificate isn't valid."],
};
const PORTS: [number, string, string][] = [
  [20, "FTP data", "Close if unused"], [21, "FTP", "Unencrypted; prefer SFTP"], [22, "SSH / SFTP", "Allow only trusted addresses; use keys"], [23, "Telnet", "Unencrypted; keep closed"], [25, "SMTP (server to server mail)", "Often blocked by hosts"], [53, "DNS", "Open only on DNS servers"], [80, "HTTP", "Open for websites"], [110, "POP3", "Prefer 995"], [123, "NTP (time)", ""], [143, "IMAP", "Prefer 993"], [443, "HTTPS", "Open for websites"], [465, "SMTP over TLS (sending mail)", ""], [587, "Mail submission", "For sending from apps"], [993, "IMAP over TLS", ""], [995, "POP3 over TLS", ""], [1433, "Microsoft SQL Server", "Never open to the internet"], [2082, "cPanel", ""], [2083, "cPanel (secure)", ""], [2375, "Docker API (unencrypted)", "Never expose"], [3000, "Common Node.js dev server", ""], [3306, "MySQL / MariaDB", "Never open to the internet"], [3389, "Remote Desktop", "A common attack target"], [5173, "Vite dev server", ""], [5432, "PostgreSQL", "Never open to the internet"], [5900, "VNC", "Keep closed"], [6379, "Redis", "Never open to the internet"], [8000, "Common dev web server", ""], [8080, "Alternative web port", ""], [8443, "Alternative secure web port", ""], [9200, "Elasticsearch", "Never open to the internet"], [11211, "Memcached", "Never expose"], [27017, "MongoDB", "Never open to the internet"],
];
const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
const hostName = (v: string) => {
  const s = need(v, "your domain").toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(s)) throw new UserError("Enter a domain such as example.com.");
  return s;
};

export const devPack: Pack[] = [
  t("json-to-csv", "JSON to CSV Converter", [area("text", "JSON list of objects", '[{"name":"Asha","city":"Pune"},{"name":"Ravi","city":"Delhi"}]')],
    ["Turns a JSON list into a spreadsheet file.", "To open API data in Excel or Sheets.", "Nested values are kept as JSON text inside the cell.", "Spreadsheets can't read JSON, and copying values by hand isn't practical."],
    ({ text }) => {
      const v = json(text), list = Array.isArray(v) ? v : [v];
      if (!list.length || !list.every(isObject)) throw new UserError('Use a list of objects, such as [{"name":"Asha"}].');
      const head = [...new Set(list.flatMap(Object.keys))];
      // A leading = + - @ would run as a formula in a spreadsheet, so text values get an apostrophe.
      const cell = (x: unknown) => { let s = x === undefined || x === null ? "" : typeof x === "object" ? JSON.stringify(x) : String(x); if (typeof x === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      return out(`${list.length} rows and ${head.length} columns.`, [head.map(cell).join(","), ...list.map((o) => head.map((h) => cell(o[h])).join(","))].join("\n"), "CSV");
    }),

  t("csv-to-json", "CSV to JSON Converter", [area("text", "CSV with a header row", "name,city\nAsha,Pune"), sel("sep", "Values are separated by", ["Comma", "Semicolon", "Tab"])],
    ["Turns spreadsheet text into JSON.", "To load a list into your code or an API.", "Everything stays as text, so phone numbers keep their leading zeros.", "Splitting CSV on commas by hand breaks on quoted values."],
    ({ text, sep }) => {
      need(text, "some CSV");
      const [head, ...body] = parseCsv(text.replace(/^﻿/, ""), sep === "Tab" ? "\t" : sep === "Semicolon" ? ";" : ",").filter((r) => r.some((c) => c.trim()));
      if (!head || !body.length) throw new UserError("Add a header row and at least one row of values.");
      return out(`${body.length} records.`, JSON.stringify(body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim() || `column${i + 1}`, r[i] ?? ""]))), null, 2), "JSON");
    }),

  t("json-to-typescript", "JSON to TypeScript Types", [area("text", "Sample JSON", '{"id":1,"name":"Asha","tags":["a"]}')],
    ["Writes TypeScript types that match sample JSON.", "When your code reads an API reply.", "It only knows what is in the sample, so check optional and null fields.", "Types catch misspelled field names before your users do."],
    ({ text }) => out("Types written from your sample.", toTypes(json(text)), "TypeScript")),

  t("xml-formatter", "XML Formatter", [area("text", "XML", "<a><b>1</b><c/></a>")],
    ["Indents XML so it can be read, and reports unmatched tags.", "Reading sitemaps, feeds or API replies.", "This checks tag pairing only, not every XML rule.", "One long line of XML hides the missing tag that is breaking it."],
    ({ text }) => {
      const parts = need(text, "some XML").match(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g) || [];
      const open: string[] = [], rowsOut: string[] = [];
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i].trim();
        if (!p) continue;
        const close = p.match(/^<\/([^\s>]+)/), start = p.match(/^<([^!?/\s>]+)/);
        if (close) { const was = open.pop(); if (was !== close[1]) throw new UserError(`Tags don't match: found </${close[1]}> ${was ? `while <${was}> is open` : "with nothing open"}.`); }
        const pad = "  ".repeat(open.length);
        // Keep <a>text</a> on one line.
        const body = parts[i + 1], end = parts[i + 2];
        if (start && !p.endsWith("/>") && body && !body.startsWith("<") && end?.startsWith(`</${start[1]}`)) { rowsOut.push(pad + p + body.trim() + end.trim()); i += 2; continue; }
        rowsOut.push(pad + p);
        if (start && !p.endsWith("/>")) open.push(start[1]);
      }
      if (open.length) throw new UserError(`<${open.at(-1)}> is never closed.`);
      return out("Formatted. Tags match.", rowsOut.join("\n"), "XML");
    }),

  t("html-entities", "HTML Entity Encoder and Decoder", [area("text", "Text", "<p>Tom & Jerry</p>"), sel("mode", "What to do", ["Encode", "Decode"])],
    ["Converts characters so HTML shows them as text.", "To display code on a page, or read encoded text.", "Encoding turns < > & and quotes into safe codes.", "Unencoded user text on a page is how script injection attacks begin."],
    ({ text, mode }) => {
      need(text, "some text");
      if (mode === "Encode") return out("Encoded.", escapeHtml(text));
      const names: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", copy: "©", reg: "®", trade: "™", rupee: "₹", hellip: "…", mdash: "—", ndash: "–" };
      return out("Decoded.", text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e: string) => {
        if (e[0] !== "#") return names[e.toLowerCase()] ?? all;
        const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
        return n <= 0x10ffff ? String.fromCodePoint(n) : all;
      }));
    }),

  t("number-base", "Number Base Converter", [f("value", "Number", "255"), sel("base", "It is written in", ["Decimal", "Hexadecimal", "Binary", "Octal"])],
    ["Converts between decimal, hexadecimal, binary and octal.", "Reading permissions, colours, flags or addresses.", "Whole numbers only; very large ones stay exact.", "Servers and code mix these number systems, and reading one as another causes bugs."],
    ({ value, base }) => {
      const size = base === "Hexadecimal" ? 16 : base === "Binary" ? 2 : base === "Octal" ? 8 : 10;
      const s = need(value, "a number").replace(/[\s_]/g, "").replace(size === 16 ? /^0x/i : size === 2 ? /^0b/i : size === 8 ? /^0o/i : /^$/, "").toLowerCase();
      if (!s || s.length > 100 || [...s].some((c) => !"0123456789abcdef".slice(0, size).includes(c))) throw new UserError(`That isn't a whole ${base.toLowerCase()} number.`);
      const n = [...s].reduce((a, c) => a * BigInt(size) + BigInt(parseInt(c, 16)), BigInt(0));
      return result("good", "Converted.", rows([["Decimal", n.toString(10)], ["Hexadecimal", n.toString(16).toUpperCase()], ["Binary", n.toString(2)], ["Octal", n.toString(8)]]));
    }),

  t("color-converter", "Colour Code Converter", [f("color", "Colour", "#1a73e8")],
    ["Converts a colour between HEX, RGB and HSL.", "When a design tool and your code use different formats.", "All three lines are the same colour.", "Using one exact colour everywhere keeps a site looking consistent."],
    ({ color: c }) => { const rgb = color(c), hex = `#${rgb.map(hex2).join("")}`; return result("good", "Converted.", rows([["HEX", hex], ["RGB", `rgb(${rgb.join(", ")})`], ["HSL", hsl(rgb)]]), pre(`${hex}`, "Copy HEX")); }),

  t("contrast-checker", "Colour Contrast Checker", [f("text", "Text colour", "#555555"), f("background", "Background colour", "#ffffff")],
    ["Tests whether text can be read against its background.", "When choosing colours for text and buttons.", "Normal text should reach 4.5 to 1; large text 3 to 1.", "Faint text is unreadable for many people, especially on phones in sunlight."],
    ({ text, background }) => {
      const [a, b] = [luminance(color(text)), luminance(color(background))].sort((x, y) => y - x), ratio = (a + 0.05) / (b + 0.05);
      // Truncate: 4.499 must not be shown as passing 4.5.
      const shown = (Math.floor(ratio * 100) / 100).toFixed(2);
      return result(ratio >= 4.5 ? "good" : ratio >= 3 ? "warn" : "bad", `Contrast is ${shown} to 1.`, checks([[ratio >= 4.5, "Normal text (AA, 4.5)"], [ratio >= 3, "Large text and icons (AA, 3)"], [ratio >= 7 ? true : "warn", "Stricter level (AAA, 7)"]]));
    }),

  t("px-rem-converter", "PX and REM Converter", [f("value", "Size", "24px"), f("root", "Base font size in px", "16", { value: "16", type: "number" })],
    ["Converts between pixels and rem units.", "While writing CSS.", "Browsers use 16px as the base unless it has been changed.", "Sizes in rem grow when a visitor increases their text size; fixed pixels may not."],
    ({ value, root }) => {
      const m = need(value, "a size").match(/^(-?\d*\.?\d+)\s*(px|rem)?$/i), base = num(root, "the base size", 1, 100);
      if (!m) throw new UserError("Enter a size such as 24px or 1.5rem.");
      const px = m[2]?.toLowerCase() === "rem" ? +m[1] * base : +m[1];
      return result("good", `${+px.toFixed(4)}px = ${+(px / base).toFixed(4)}rem.`, rows([["Pixels", `${+px.toFixed(4)}px`], ["REM", `${+(px / base).toFixed(4)}rem`]]));
    }),

  t("aspect-ratio-calculator", "Aspect Ratio Calculator", [f("width", "Width", "1920", { type: "number" }), f("height", "Height", "1080", { type: "number" }), f("newWidth", "New width (optional)", "800", { type: "number", optional: true })],
    ["Finds the shape of an image or video and the matching height for a new width.", "Resizing pictures without stretching them.", "Keeping the same ratio keeps the same shape.", "Stretched or squashed images make a site look broken."],
    ({ width, height, newWidth }) => {
      const w = num(width, "the width", 1), h = num(height, "the height", 1);
      const gcd = (a: number, b: number): number => (b < 0.5 ? a : gcd(b, a % b));
      const g = gcd(Math.round(w), Math.round(h));
      const nw = newWidth?.trim() ? num(newWidth, "the new width", 1) : 0;
      return result("good", `The ratio is ${Math.round(w) / g}:${Math.round(h) / g}.`, rows([["Decimal", (w / h).toFixed(3)], nw ? ["New size", `${nw} × ${Math.round((nw * h) / w)}`] : null, ["CSS", `aspect-ratio: ${w} / ${h};`]]));
    }),

  t("url-parser", "URL Parser", [f("url", "Web address", "https://example.com/shop?item=cake&size=1#top")],
    ["Breaks a web address into its parts.", "Reading long tracking links or debugging requests.", "Values are shown decoded.", "Seeing the real domain in a long link helps you spot a fake one."],
    ({ url }) => {
      const u = webUrl(url);
      return result("good", `This link goes to ${u.hostname}.`, rows([["Protocol", u.protocol.slice(0, -1)], ["Domain", u.hostname], ["Port", u.port || "default"], ["Path", u.pathname], ["Part after #", u.hash.slice(1)], ["User name in link", u.username]]), table(["Name", "Value"], [...u.searchParams], "Query values"));
    }),

  t("chmod-calculator", "chmod Calculator", [f("value", "Permission number or letters", "755")],
    ["Explains Linux file permissions.", "Setting permissions on a server.", "Usual choices: folders 755, files 644, private keys 600.", "Setting 777 to fix an error lets anyone on the server change your files."],
    ({ value }) => {
      let s = need(value, "a permission such as 755");
      if (/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(s)) s = [0, 3, 6].map((i) => [4, 2, 1].reduce((a, n, k) => a + (s[i + k] === "-" ? 0 : n), 0)).join("");
      if (!/^[0-7]{3}$/.test(s)) throw new UserError("Enter three digits such as 644, or letters such as rw-r--r--.");
      const letters = [...s].map((d) => `${+d & 4 ? "r" : "-"}${+d & 2 ? "w" : "-"}${+d & 1 ? "x" : "-"}`);
      const open = (+s[2] & 2) > 0;
      return result(open ? "bad" : "good", open ? `${s} lets anyone write to it. Avoid this.` : `${s} means ${letters.join("")}.`,
        table(["Who", "Read", "Write", "Run"], ["Owner", "Group", "Everyone else"].map((who, i) => [who, ...letters[i].split("").map((c) => (c === "-" ? "No" : "Yes"))])), pre(`chmod ${s} filename`, "Command"));
    }),

  t("env-example-generator", ".env.example Generator", [area("text", "Your .env file", "DATABASE_URL=...\nAPI_KEY=...")],
    ["Removes the values from a settings file and keeps the names.", "To share which settings a project needs.", "Only names remain. Comments are dropped because they sometimes hold secrets.", "Teammates learn what to fill in without ever receiving your passwords."],
    ({ text }) => {
      const names = lines(need(text, "your .env file")).map((l) => l.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/)?.[1]).filter(Boolean) as string[];
      // A value that continues over several lines (such as a key) can look like a name, so keep ordinary names only.
      const kept = [...new Set(names.filter((n) => n.length <= 80))];
      if (!kept.length) throw new UserError("No settings in the form NAME=value were found.");
      return out(`${kept.length} setting names. No values are included.`, kept.map((n) => `${n}=`).join("\n"), ".env.example");
    }),

  t("redirect-rule-generator", "Redirect Rule Generator", [f("from", "Old path", "/old-page"), f("to", "New address", "https://example.com/new-page"), sel("server", "Your server", ["Apache (.htaccess)", "Nginx", "Netlify or Cloudflare Pages (_redirects)", "Next.js"]), sel("kind", "Kind of move", ["Permanent (301)", "Temporary (302)"])],
    ["Writes the rule that sends an old address to a new one.", "After renaming or moving a page.", "Test the old address afterwards. Browsers remember permanent redirects, so use temporary while trying.", "Without redirects, old links break and search rankings for them are lost."],
    ({ from, to, server, kind }) => {
      const a = need(from, "the old path"), b = need(to, "the new address");
      if (!/^\/[A-Za-z0-9/_.~%-]*$/.test(a)) throw new UserError("The old path should start with / and have no spaces or ? parts.");
      if (!/^(\/|https?:\/\/)[A-Za-z0-9/_.~%?=&#:-]*$/.test(b)) throw new UserError("The new address should start with / or https://, without spaces.");
      const code = kind.startsWith("Perm") ? 301 : 302;
      const rule = server.startsWith("Apache") ? `Redirect ${code} ${a} ${b}` : server === "Nginx" ? `location = ${a} {\n    return ${code} ${b};\n}` : server === "Next.js" ? `// next.config\nasync redirects() {\n  return [{ source: ${JSON.stringify(a)}, destination: ${JSON.stringify(b)}, permanent: ${code === 301} }];\n}` : `${a} ${b} ${code}`;
      return out(server === "Next.js" ? "Next.js sends 308 or 307, which work the same way." : "Add this to your server settings.", rule, "Rule");
    }),

  t("http-code-meaning", "HTTP Status Code Meanings", [f("code", "Status code", "404")],
    ["Explains what a web status number means.", "When a browser, log or API shows a number.", "2xx worked, 3xx moved, 4xx a problem with the request, 5xx a problem on the server.", "The number tells you which side to fix before you change anything."],
    ({ code }) => {
      const n = num(code, "a status code", 100, 599), found = CODES[n];
      const family = ["Information", "Success", "Redirect", "Problem with the request", "Problem on the server"][Math.floor(n / 100) - 1];
      return result("info", found ? `${n} ${found[0]}: ${found[1]}` : `${n} isn't in the common list. It belongs to the group “${family}”.`, rows([["Group", family]]));
    }),

  t("port-meaning", "Port Number Lookup", [f("value", "Port number or service name", "5432")],
    ["Says what a port is usually used for.", "Reading firewall rules or a port scan.", "Programs can use any port, so this is the usual use, not proof.", "Knowing what a port is for helps you decide whether it should be open."],
    ({ value }) => {
      const q = need(value, "a port or service").toLowerCase();
      const found = PORTS.filter(([p, name]) => (/^\d+$/.test(q) ? p === +q : name.toLowerCase().includes(q)));
      return found.length ? result("info", `${found.length} match${found.length === 1 ? "" : "es"}.`, table(["Port", "Usual use", "Advice"], found)) : result("info", "That isn't in the list of common ports.");
    }),

  t("css-gradient-generator", "CSS Gradient Generator", [f("first", "First colour", "#1a73e8"), f("second", "Second colour", "#8e24aa"), f("angle", "Angle in degrees", "135", { value: "135", type: "number" })],
    ["Writes the CSS for a blend between two colours.", "For backgrounds and buttons.", "Check text on top stays readable at both ends.", "A CSS gradient loads instantly, unlike a background picture."],
    ({ first, second, angle }) => {
      const a = `#${color(first).map(hex2).join("")}`, b = `#${color(second).map(hex2).join("")}`, deg = num(angle, "the angle", 0, 360);
      return out("Paste this into your stylesheet.", `background: ${a};\nbackground: linear-gradient(${deg}deg, ${a}, ${b});`, "CSS");
    }),

  t("box-shadow-generator", "CSS Box Shadow Generator", [f("y", "Distance down (px)", "8", { value: "8", type: "number" }), f("blur", "Softness (px)", "24", { value: "24", type: "number" }), f("opacity", "Strength (1 to 100)", "15", { value: "15", type: "number" })],
    ["Writes the CSS for a soft shadow.", "To lift cards or menus from the page.", "Low strength with more softness looks most natural.", "Shadows show what sits on top, which helps people read a layout."],
    ({ y, blur, opacity }) => out("Paste this into your stylesheet.", `box-shadow: 0 ${num(y, "the distance", -200, 200)}px ${num(blur, "the softness", 0, 400)}px rgba(0, 0, 0, ${num(opacity, "the strength", 1, 100) / 100});`, "CSS")),

  t("markdown-table-generator", "Markdown Table Generator", [area("text", "Rows, with values separated by commas or tabs", "Plan,Price\nBasic,99\nPro,299")],
    ["Turns rows into a Markdown table.", "For README files and documentation.", "The first row becomes the headings. You can paste straight from a spreadsheet.", "Typing table borders by hand is fiddly and easy to break."],
    ({ text }) => {
      need(text, "your rows");
      const all = parseCsv(text, text.includes("\t") ? "\t" : ",").filter((r) => r.some((c) => c.trim()));
      const wide = Math.max(...all.map((r) => r.length));
      const line = (r: string[]) => `| ${Array.from({ length: wide }, (_, i) => (r[i] || "").trim().replace(/\|/g, "\\|").replace(/\n/g, " ")).join(" | ")} |`;
      return out(`${all.length} rows.`, [line(all[0]), `|${" --- |".repeat(wide)}`, ...all.slice(1).map(line)].join("\n"), "Markdown");
    }),

  t("string-escape", "String Escape for Code", [area("text", "Text", 'He said "hi"\nBye'), sel("target", "Put it inside", ["JSON or JavaScript", "SQL string", "Regular expression", "Terminal (bash)"])],
    ["Adds the escape characters needed to put text inside code.", "When quotes or new lines break your code.", "For SQL in real programs, use query parameters instead of building strings.", "Unescaped quotes cause errors and open the door to injection attacks."],
    ({ text, target }) => {
      need(text, "some text");
      const made = target === "JSON or JavaScript" ? JSON.stringify(text) : target === "SQL string" ? `'${text.replace(/'/g, "''")}'` : target === "Regular expression" ? text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : quote(text);
      return out(`Escaped for ${target}.`, made);
    }),

  t("curl-command-generator", "cURL Command Generator", [f("url", "Address", "https://api.example.com/users"), sel("method", "Method", ["GET", "POST", "PUT", "PATCH", "DELETE"]), area("headers", "Headers, one per line (optional)", "Authorization: Bearer YOUR_TOKEN", opt), area("body", "JSON body (optional)", '{"name":"Asha"}', opt)],
    ["Builds a command that sends a web request from a terminal.", "Testing an API.", "Nothing is sent from here; copy the command and run it yourself. Written for bash.", "Testing an API directly shows whether a problem is in the server or your code."],
    ({ url, method, headers, body }) => {
      const parts = [`curl -i -X ${method} ${quote(webUrl(url).href)}`];
      const heads = lines(headers || "").map((h) => h.trim()).filter(Boolean);
      for (const h of heads) { if (!/^[A-Za-z0-9-]+:/.test(h)) throw new UserError(`Write headers as Name: value. Problem line: ${h.slice(0, 60)}`); parts.push(`-H ${quote(h)}`); }
      if (body?.trim()) { json(body); if (!heads.some((h) => /^content-type:/i.test(h))) parts.push("-H 'Content-Type: application/json'"); parts.push(`--data-raw ${quote(body.trim())}`); }
      return out("Run this in a terminal.", parts.join(" \\\n  "), "Command");
    }),

  t("nginx-config-generator", "Nginx Config Generator", [f("domain", "Domain", "example.com"), sel("kind", "What are you serving?", ["App on a port (Node, Python…)", "Static files", "PHP site"]), f("target", "Port number, or folder for files and PHP", "3000")],
    ["Writes a starting Nginx server block.", "Putting a site on your own server.", "Save it, run nginx -t to test, reload, then add HTTPS with certbot.", "A correct starting file avoids the usual mistakes with headers, paths and PHP."],
    ({ domain, kind, target }) => {
      const d = hostName(domain), v = need(target, "a port or folder");
      const head = `server {\n    listen 80;\n    listen [::]:80;\n    server_name ${d} www.${d};\n`;
      let body: string;
      if (kind.startsWith("App")) {
        const port = num(v, "the port", 1, 65535);
        body = `\n    location / {\n        proxy_pass http://127.0.0.1:${port};\n        proxy_http_version 1.1;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";\n    }\n}`;
      } else {
        if (!/^\/[A-Za-z0-9/_.-]*$/.test(v)) throw new UserError("Give the folder as a full path such as /var/www/site.");
        body = kind === "Static files" ? `    root ${v};\n    index index.html;\n\n    location / {\n        try_files $uri $uri/ =404;\n    }\n}` : `    root ${v};\n    index index.php index.html;\n\n    location / {\n        try_files $uri $uri/ /index.php?$args;\n    }\n\n    location ~ \\.php$ {\n        include snippets/fastcgi-php.conf;\n        fastcgi_pass unix:/run/php/php-fpm.sock;\n    }\n\n    location ~ /\\. {\n        deny all;\n    }\n}`;
      }
      return out("Starting configuration. Adjust paths for your server.", head + body, `/etc/nginx/sites-available/${d}`);
    }),
];
