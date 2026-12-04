// Browser tools for developers. Nothing typed here leaves the device.
import { UserError, result, rows, list, pre, links, type Result, type Section } from "./result";

const need = (v: string | undefined, what: string) => {
  if (!v || !v.trim()) throw new UserError(`Enter ${what} first.`);
  return v;
};

/* ---------- error explainer ---------- */
type Known = [RegExp, string, string, string[]];
const ERRORS: Known[] = [
  [/EADDRINUSE|address already in use|port \d+ is (already )?in use/i, "Port already in use", "Another program is already listening on that port.", ["Stop the other copy of your app (it is often still running in another terminal).", "Find it: Windows `netstat -ano | findstr :3000`, Mac/Linux `lsof -i :3000`.", "Or start your app on a different port."]],
  [/ECONNREFUSED|ERR_CONNECTION_REFUSED|connection refused/i, "Connection refused", "Nothing is accepting connections at that address and port.", ["Start the server or database you are connecting to.", "Check the host and port. Inside Docker, `localhost` means the container itself.", "Check the firewall."]],
  [/ERR_NAME_NOT_RESOLVED|ENOTFOUND|getaddrinfo|DNS_PROBE|could not resolve host/i, "Name not found", "The name couldn't be turned into an IP address.", ["Check the spelling.", "Check the domain's A or CNAME record.", "After a DNS change, wait and clear your DNS cache."]],
  [/ETIMEDOUT|ERR_CONNECTION_TIMED_OUT|timed? ?out/i, "Timed out", "Something took too long to answer, often because traffic is being silently dropped.", ["Check the server is running.", "Open the port in the firewall and cloud security rules.", "Check the IP address is current."]],
  [/ECONNRESET|ERR_CONNECTION_RESET|socket hang up/i, "Connection cut off", "The other side closed the connection part way.", ["Read the server's logs at that moment for a crash.", "Check proxy timeouts and request size limits."]],
  [/CORS|Access-Control-Allow-Origin|blocked by CORS/i, "Blocked by CORS", "The browser won't let your page read a reply from another address unless that server allows it.", ["Add `Access-Control-Allow-Origin` with your site's address on the API server.", "For requests with custom headers, also answer the OPTIONS request.", "It must be fixed on the server; changing front-end code won't remove it."]],
  [/\b502\b|bad gateway/i, "502 Bad Gateway", "The web server in front couldn't get a good answer from your app.", ["Check the app is running.", "Check the proxy points to the right port.", "Read the app's logs."]],
  [/\b503\b|service unavailable/i, "503 Service Unavailable", "The server can't take requests right now.", ["Check whether it is restarting or in maintenance.", "Check memory, CPU and plan limits."]],
  [/\b504\b|gateway time-?out/i, "504 Gateway Timeout", "Your app took too long to answer the server in front of it.", ["Find the slow database query or outside call.", "Move long jobs to the background."]],
  [/\b500\b|internal server error/i, "500 Internal Server Error", "Your server code crashed while handling the request.", ["Read the server logs: the real error is there.", "Check environment variables and the database connection.", "Test the same request locally."]],
  [/\b404\b|not found.*route|Cannot GET/i, "404 Not Found", "The server has nothing at that address.", ["Check the path and capital letters (Linux treats them as different).", "Check the route exists and the file was deployed.", "Single-page apps need all paths sent to index.html."]],
  [/\b401\b|unauthori[sz]ed/i, "401 Unauthorized", "The request has no valid sign-in.", ["Send the token or API key.", "Check it hasn't expired."]],
  [/\b403\b|forbidden/i, "403 Forbidden", "You are identified but not allowed.", ["Check the account's permissions.", "For files, check folder permissions and that an index file exists."]],
  [/\b429\b|too many requests|rate limit/i, "Too many requests", "You hit a usage limit.", ["Wait and retry with a growing delay.", "Cache replies so you ask less often."]],
  [/CERT_|ERR_SSL|SSL_ERROR|self.signed certificate|certificate (has )?expired|unable to verify the first certificate/i, "Certificate problem", "The secure connection's certificate isn't trusted.", ["Renew an expired certificate.", "Make sure it covers the exact name you use.", "Include the full chain. Don't turn off certificate checking in production."]],
  [/mixed content/i, "Mixed content", "A secure page is loading something over plain http.", ["Change those links to https."]],
  [/EACCES|EPERM|permission denied/i, "Permission denied", "The program isn't allowed to use that file or port.", ["Check who owns the file and its permissions.", "Ports below 1024 need extra rights on Linux.", "Avoid fixing it by running everything as administrator."]],
  [/Permission denied \(publickey\)/i, "SSH key rejected", "The server didn't accept your SSH key.", ["Add your public key to the server or Git host.", "Check you are using the right username and key (`ssh -v` shows which)."]],
  [/ENOENT|no such file or directory/i, "File or folder not found", "A path points to something that isn't there.", ["Check the path and the folder you are running from.", "Check capital letters.", "Run the install step if a package file is missing."]],
  [/Cannot find module|MODULE_NOT_FOUND|Module not found/i, "Module not found", "Your code imports something that isn't installed or has a different path.", ["Run `npm install`.", "Add the package if it is missing from package.json.", "Check the file path and capital letters."]],
  [/ERESOLVE|peer dependenc/i, "Package versions conflict", "Two packages want different versions of the same dependency.", ["Read which package asks for which version.", "Update the older one. Use `--legacy-peer-deps` only as a temporary step."]],
  [/command not found|is not recognized as/i, "Command not found", "The program isn't installed or isn't on your PATH.", ["Install it, then open a new terminal.", "For project tools, run them with `npx`."]],
  [/heap out of memory|ENOMEM|out of memory|Killed$/im, "Out of memory", "The program needed more memory than it was given.", ["Close other programs or use a bigger server.", "Process large data in pieces.", "On a small server, add swap."]],
  [/ENOSPC|no space left on device/i, "Disk is full", "There is no room to write.", ["Delete old logs, builds and unused Docker images.", "On Linux, `df -h` shows what is full."]],
  [/Cannot read propert(y|ies) of (undefined|null)|is not a function|undefined is not an object/i, "Using a value that isn't there", "Your JavaScript expected an object or function but got nothing, or something else.", ["Look at the line in the stack trace.", "Log the value just before it.", "Check data has loaded before using it."]],
  [/Unexpected token .*(JSON|<)|JSON\.parse|Unexpected end of JSON/i, "That reply isn't valid JSON", "Your code expected JSON but received something else, often an HTML error page.", ["Print the raw reply and the status code.", "Check the address of the request."]],
  [/Hydration failed|did not match/i, "React hydration mismatch", "The page rendered on the server differs from the first render in the browser.", ["Don't use time, random values or `window` during the first render.", "Check for invalid HTML nesting."]],
  [/ModuleNotFoundError|No module named/i, "Python module not found", "The package isn't installed in the Python you are running.", ["Activate your virtual environment.", "Install with `python -m pip install <name>`."]],
  [/IndentationError|SyntaxError|Parse error/i, "Syntax error", "The code isn't written in a way the language understands.", ["Look at the line named and the one before it.", "Check brackets, quotes, commas and indentation."]],
  [/ER_ACCESS_DENIED|password authentication failed|Access denied for user/i, "Database sign-in failed", "The username, password or allowed host is wrong.", ["Check the connection settings in your environment variables.", "Check that user may connect from your server."]],
  [/too many connections/i, "Too many database connections", "Your app opens more connections than the database allows.", ["Use a connection pool.", "Close connections you no longer need."]],
  [/refusing to merge|non-fast-forward|failed to push/i, "Git push rejected", "The remote has changes you don't have.", ["Run `git pull --rebase`, solve any conflicts, then push.", "Avoid force push on shared branches."]],
  [/merge conflict|CONFLICT \(/i, "Git merge conflict", "The same lines changed in two places.", ["Open each marked file, keep the right text and remove the <<<<<<< markers.", "Then `git add` and continue."]],
  [/not a git repository/i, "Not a Git repository", "You are outside a project that uses Git.", ["Change into the project folder, or run `git init`."]],
];

export function explainError({ text }: Record<string, string>): Result {
  const input = need(text, "the error message").slice(0, 8000);
  // More specific messages first when several match.
  const hits = ERRORS.filter(([re]) => re.test(input)).sort((a, b) => Number(b[1] === "SSH key rejected") - Number(a[1] === "SSH key rejected")).slice(0, 3);
  const firstLine = input.trim().split("\n")[0].slice(0, 150);
  const search = links([["Search the web for this message", `https://www.google.com/search?q=${encodeURIComponent(`"${firstLine}"`)}`]], "Search (this sends the first line to Google)");
  if (!hits.length) return result("info", "This error isn't in the list yet. Read the first line and the last “caused by” line, then search for them.", search);
  const sections: (Section | null)[] = hits.flatMap(([, title, meaning, fixes]) => [rows([["What it means", meaning]], title), list(fixes, "How to fix it")]);
  return result("info", hits.length === 1 ? `Looks like: ${hits[0][1]}.` : `Possible matches: ${hits.map((h) => h[1]).join(", ")}.`, ...sections, search);
}

/* ---------- secret scanner ---------- */
const SECRETS: [string, RegExp][] = [
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ["AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}/g],
  ["GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/g],
  ["Stripe live key", /\b[sr]k_live_[A-Za-z0-9]{16,}/g],
  ["Anthropic API key", /\bsk-ant-[A-Za-z0-9_-]{20,}/g],
  ["OpenAI-style API key", /\bsk-(?!ant-)(?:proj-)?[A-Za-z0-9_-]{32,}/g],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/g],
  ["SendGrid key", /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{30,}/g],
  ["Telegram bot token", /\b\d{8,10}:AA[A-Za-z0-9_-]{32,}/g],
  ["Password inside a connection address", /\b[a-z][a-z0-9+.-]{1,20}:\/\/[^\s/:@'"]{1,100}:[^\s/@'"]{3,100}@/gi],
  ["Sign-in token (JWT)", /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g],
  ["Password or secret written in code", /(?:password|passwd|pwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token)["']?\s{0,5}[:=]\s{0,5}["']([^"'\s]{6,200})["']/gi],
  ["Password or secret in a settings file", /^[A-Z0-9_]{0,60}(?:PASSWORD|SECRET|API_KEY|TOKEN)[A-Z0-9_]{0,60}=([^\s"'$<{]{6,200})\s*$/gm],
];
const mask = (s: string) => (s.length <= 8 ? "••••" : `${s.slice(0, 4)}••••${s.slice(-2)}`);

export function scanSecrets({ text }: Record<string, string>): Result {
  const input = need(text, "the code or file to check");
  if (input.length > 500_000) throw new UserError("Paste less than 500,000 characters at a time.");
  const found: { line: number; kind: string; shown: string; at: number }[] = [];
  for (const [kind, re] of SECRETS) {
    for (const m of input.matchAll(re)) {
      const line = input.slice(0, m.index).split("\n").length;
      // One finding per line: the most specific pattern is listed first.
      if (!found.some((f) => f.line === line)) found.push({ line, kind, shown: kind === "Private key" ? "(key block)" : mask(m[1] || m[0]), at: m.index });
      if (found.length >= 100) break;
    }
  }
  if (!found.length) return result("good", "No known kinds of secrets found. This can't recognise every secret, so still look yourself.");
  found.sort((a, b) => a.at - b.at);
  return result("bad", `${found.length} possible secret${found.length === 1 ? "" : "s"} found. Nothing was sent anywhere.`,
    { table: { head: ["Line", "Looks like", "Value (hidden)"], rows: found.map((f) => [String(f.line), f.kind, f.shown]) } },
    list(["If it was ever pushed or shared, replace (rotate) it. Deleting the line is not enough, because history keeps it.", "Move secrets into environment variables.", "Add your .env file to .gitignore."], "What to do"));
}

/* ---------- diff ---------- */
export function diffLines(a: string[], b: string[]): [" " | "+" | "-", string][] {
  let start = 0, endA = a.length, endB = b.length;
  while (start < endA && start < endB && a[start] === b[start]) start++;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  const x = a.slice(start, endA), y = b.slice(start, endB);
  if (x.length > 3000 || y.length > 3000) throw new UserError("Too many changed lines to compare here. Compare a smaller part.");
  // Longest common subsequence, filled from the end so the walk goes forwards.
  const w = y.length + 1, t = new Uint16Array((x.length + 1) * w);
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) t[i * w + j] = x[i] === y[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
  const out: [" " | "+" | "-", string][] = a.slice(0, start).map((l) => [" ", l]);
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { out.push([" ", x[i]]); i++; j++; }
    else if (i < x.length && (j >= y.length || t[(i + 1) * w + j] >= t[i * w + j + 1])) out.push(["-", x[i++]]);
    else out.push(["+", y[j++]]);
  }
  return out.concat(a.slice(endA).map((l) => [" ", l]));
}

export function diff({ before, after }: Record<string, string>): Result {
  const split = (s: string) => s.replace(/\r\n/g, "\n").split("\n");
  const out = diffLines(split(need(before, "the first text")), split(need(after, "the second text")));
  const added = out.filter((l) => l[0] === "+").length, removed = out.filter((l) => l[0] === "-").length;
  if (!added && !removed) return result("good", "The two texts are the same.");
  // Show changes with three unchanged lines around them.
  const keep = out.map((_, i) => out.slice(Math.max(0, i - 3), i + 4).some((l) => l[0] !== " "));
  const shown = out.map((l, i) => (keep[i] ? `${l[0]} ${l[1]}` : i && keep[i - 1] ? "  …" : null)).filter((l) => l !== null);
  return result("info", `${added} line${added === 1 ? "" : "s"} added, ${removed} removed.`, pre(shown.join("\n"), "Changes (+ added, - removed)"));
}

/* ---------- timestamps ---------- */
export function timestamp({ value }: Record<string, string>): Result {
  const v = (value || "").trim();
  let date: Date, read = "The time now";
  if (!v) date = new Date();
  else if (/^-?\d+(\.\d+)?$/.test(v)) {
    const n = Number(v), size = Math.abs(n);
    const [unit, ms] = size < 1e11 ? ["seconds", n * 1000] : size < 1e14 ? ["milliseconds", n] : size < 1e17 ? ["microseconds", n / 1000] : ["nanoseconds", n / 1e6];
    date = new Date(ms as number);
    read = `Read as Unix time in ${unit}`;
  } else { date = new Date(v); read = "Read as a date"; }
  if (isNaN(date.getTime())) throw new UserError("That isn't a time I can read. Try 1764806400 or 2026-12-04T10:30:00Z.");
  const secs = Math.round((date.getTime() - Date.now()) / 1000);
  const [amount, unit] = ([[31_536_000, "year"], [2_592_000, "month"], [86_400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]] as const).find(([s]) => Math.abs(secs) >= s) || [1, "second"];
  const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round(secs / amount), unit);
  return result("info", `${read}.`, rows([["Your local time", date.toString()], ["UTC", date.toUTCString()], ["ISO 8601", date.toISOString()], ["Unix seconds", Math.floor(date.getTime() / 1000)], ["Unix milliseconds", date.getTime()], ["From now", relative]]));
}

/* ---------- .gitignore ---------- */
const SECRET_FILES = ["# Secrets", ".env", ".env.*", "!.env.example", "*.pem", "*.key"];
const SYSTEM = ["# System files", ".DS_Store", "Thumbs.db", "*.log"];
const STACKS: Record<string, string[]> = {
  "Node.js": ["node_modules/", "dist/", "build/", "coverage/", "npm-debug.log*"],
  "Next.js": ["node_modules/", ".next/", "out/", "build/", "coverage/", ".vercel", ".open-next/", ".wrangler/", "*.tsbuildinfo", "next-env.d.ts"],
  "Python": ["__pycache__/", "*.py[cod]", ".venv/", "venv/", ".pytest_cache/", "dist/", "build/", "*.egg-info/"],
  "PHP / Laravel": ["/vendor/", "/node_modules/", "/public/build/", "/public/storage", "/storage/*.key", ".phpunit.result.cache"],
  "WordPress": ["wp-config.php", "wp-content/uploads/", "wp-content/cache/", "wp-content/upgrade/", "node_modules/", "vendor/"],
  "Java": ["target/", "build/", ".gradle/", "*.class", "*.jar", "*.war"],
  "Go": ["bin/", "*.exe", "*.test", "*.out", "vendor/"],
};
const EDITORS: Record<string, string[]> = { "VS Code": [".vscode/*", "!.vscode/extensions.json"], "JetBrains (IntelliJ, PyCharm…)": [".idea/", "*.iml"], "None": [] };

export function gitignore({ kind, editor }: Record<string, string>): Result {
  if (!Object.hasOwn(STACKS, kind)) throw new UserError("Choose a project type from the list.");
  const lines = [...SECRET_FILES, "", `# ${kind}`, ...STACKS[kind], "", ...(EDITORS[editor]?.length ? ["# Editor", ...EDITORS[editor], ""] : []), ...SYSTEM];
  return result("good", "Save this as a file named .gitignore in your project's main folder.", pre(lines.join("\n"), ".gitignore"),
    rows([["Already committed a file?", "Adding it here doesn't remove it. Run git rm --cached <file>, and replace any secret it held."]]));
}
