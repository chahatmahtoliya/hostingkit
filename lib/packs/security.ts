import { result, rows, pre, list, UserError } from "../result";
import { tool, f, area, sel, opt, need, num, webUrl, type Pack } from "./def";

const t = (id: string, name: string, inputs: Parameters<typeof tool>[3], text: Parameters<typeof tool>[4], fn: Parameters<typeof tool>[5]) => tool("security", id, name, inputs, text, fn);
const enc = new TextEncoder();
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64 = (bytes: Uint8Array) => { let s = ""; for (const x of bytes) s += String.fromCharCode(x); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const ROUNDS = 600_000;
async function passKey(pass: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ROUNDS, hash: "SHA-256" }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const origins = (v: string) => (v || "").split(/[\s,]+/).filter(Boolean).map((s) => webUrl(s).origin);

export const securityPack: Pack[] = [
  t("hmac-generator", "HMAC Signature Generator", [area("message", "Message or payload", '{"order":42}'), f("secret", "Secret key", "", { type: "password" }), sel("hash", "Method", ["SHA-256", "SHA-1", "SHA-512"])],
    ["Signs a message with a secret key.", "Checking webhook signatures from payment or Git services.", "The message must match byte for byte, including spaces and new lines.", "Verifying the signature stops anyone from sending your app a fake payment notice."],
    async ({ message, secret, hash }) => {
      if (!message || !secret) throw new UserError("Enter both the message and the secret key.");
      const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash }, false, ["sign"]);
      const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
      return result("good", `Signed with HMAC ${hash}.`, pre(hex(sig), "Hex"), pre(b64(new Uint8Array(sig)), "Base64"));
    }),

  t("text-encryptor", "Text Encrypt and Decrypt", [area("text", "Text, or an encrypted block", "Write the private note"), f("password", "Password", "", { type: "password" }), sel("mode", "What to do", ["Encrypt", "Decrypt"])],
    ["Locks text with a password, in your browser.", "To send a private note through an ordinary channel.", "Send the password a different way. If it is lost, the text can't be recovered.", "Passwords sent in plain chat or email stay readable for years."],
    async ({ text, password, mode }) => {
      const s = need(text, "some text");
      if (!password || password.length < 8) throw new UserError("Use a password of at least 8 characters.");
      if (mode === "Encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
        const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await passKey(password, salt), enc.encode(s)));
        const all = new Uint8Array(28 + data.length);
        all.set(salt); all.set(iv, 16); all.set(data, 28);
        return result("good", "Encrypted. Copy the whole block.", pre(`hk1.${b64(all)}`, "Encrypted"));
      }
      try {
        const all = unb64(s.replace(/\s+/g, "").replace(/^hk1\./, ""));
        const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.slice(16, 28) }, await passKey(password, all.slice(0, 16)), all.slice(28));
        return result("good", "Decrypted.", pre(new TextDecoder().decode(data), "Text"));
      } catch { throw new UserError("Couldn't decrypt. Check the password and that the whole block was copied."); }
    }),

  t("token-generator", "Secret Key Generator", [f("size", "Strength in bytes", "32", { value: "32", type: "number" })],
    ["Creates random keys for apps and servers.", "For session secrets, API keys and webhook secrets.", "Use any one of the forms. Store it in an environment variable, not in code.", "Made-up secrets can be guessed; random ones can't in practice."],
    ({ size }) => {
      const bytes = crypto.getRandomValues(new Uint8Array(Math.floor(num(size, "the size", 16, 128))));
      return result("good", `${bytes.length * 8}-bit random key, made on your device.`, pre(hex(bytes), "Hex"), pre(b64(bytes), "Base64"), pre(b64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "URL safe"));
    }),

  t("basic-auth-generator", "Basic Auth Header Generator", [f("user", "User name", "admin"), f("password", "Password", "", { type: "password" })],
    ["Builds the header for username and password sign-in.", "Testing an API or a protected staging site.", "This is encoding, not encryption. Only send it over https.", "Seeing how easily it can be reversed shows why plain http is unsafe."],
    ({ user, password }) => {
      const u = need(user, "a user name");
      if (u.includes(":")) throw new UserError("A user name can't contain a colon.");
      if (!password) throw new UserError("Enter a password first.");
      return result("good", "Header created.", pre(`Authorization: Basic ${b64(enc.encode(`${u}:${password}`))}`, "Header"));
    }),

  t("csp-generator", "Content Security Policy Generator", [area("sites", "Other sites your pages load scripts, styles or images from (optional)", "https://fonts.googleapis.com", { optional: true }), sel("mode", "Start with", ["Report only (safe to try)", "Enforce"])],
    ["Writes a header that limits where a page may load things from.", "Hardening a site against injected scripts.", "Try report only first and watch the browser console, or you may block your own scripts.", "A good policy can stop an injected script from running or sending data away."],
    ({ sites, mode }) => {
      const extra = origins(sites).join(" "), add = extra ? ` ${extra}` : "";
      const policy = `default-src 'self'; script-src 'self'${add}; style-src 'self'${add}; img-src 'self' data:${add}; font-src 'self'${add}; connect-src 'self'${add}; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'`;
      const name = mode === "Enforce" ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only";
      return result(mode === "Enforce" ? "warn" : "good", mode === "Enforce" ? "Test carefully: enforcing can break inline scripts and outside services." : "Add this response header and watch for reports.", pre(`${name}: ${policy}`, "Header"));
    }),

  t("cors-header-generator", "CORS Header Generator", [area("sites", "Websites allowed to call your API", "https://example.com"), sel("login", "Do requests send cookies or sign-in?", ["No", "Yes"])],
    ["Writes the settings that let other sites call your API.", "When the browser blocks a request with a CORS error.", "List only your own sites. With several, your server must echo back just the one that asked.", "Allowing everyone can let any website use your visitors' sign-in against your API."],
    ({ sites, login }) => {
      const all = origins(need(sites, "a website address"));
      const head = [`Access-Control-Allow-Origin: ${all[0]}`, "Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS", "Access-Control-Allow-Headers: Content-Type, Authorization", ...(login === "Yes" ? ["Access-Control-Allow-Credentials: true"] : []), "Vary: Origin"];
      const code = `const allowed = new Set(${JSON.stringify(all)});\nconst origin = req.headers.origin;\nif (allowed.has(origin)) {\n  res.setHeader("Access-Control-Allow-Origin", origin);\n  res.setHeader("Vary", "Origin");${login === "Yes" ? '\n  res.setHeader("Access-Control-Allow-Credentials", "true");' : ""}\n}`;
      return result("good", "Use these on your API server.", pre(head.join("\n"), "Headers"), all.length > 1 ? pre(code, "For several sites (Node)") : null);
    }),

  t("security-txt-generator", "security.txt Generator", [f("contact", "Where to report problems (email or page)", "security@example.com"), f("months", "Valid for how many months", "12", { value: "12", type: "number" }), f("policy", "Policy page (optional)", "https://example.com/security", opt)],
    ["Creates the file that tells researchers how to report a security problem.", "For any site that handles people's data.", "Save at /.well-known/security.txt and renew before it expires.", "Without a clear contact, someone who finds a hole may not manage to tell you."],
    ({ contact, months, policy }) => {
      const c = need(contact, "a contact"), link = /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(c) ? `mailto:${c}` : webUrl(c).href;
      const until = new Date();
      until.setUTCMonth(until.getUTCMonth() + Math.floor(num(months, "the months", 1, 12)));
      const out = [`Contact: ${link}`, `Expires: ${until.toISOString().slice(0, 10)}T00:00:00Z`, ...(policy?.trim() ? [`Policy: ${webUrl(policy).href}`] : []), "Preferred-Languages: en"];
      return result("good", "Save this as /.well-known/security.txt.", pre(out.join("\n"), "security.txt"), list(["Make sure someone actually reads that inbox."]), rows([["Expires", until.toISOString().slice(0, 10)]]));
    }),
];
