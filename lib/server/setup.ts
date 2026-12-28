// Remembers which web server, CDN and website system a check ran into, so the advice can fit the site.
import { AsyncLocalStorage } from "node:async_hooks";
import type { Setup } from "../result";

const store = new AsyncLocalStorage<Setup>();
/** Runs one check and returns what it saw beside its result. */
export async function watch<T>(run: () => Promise<T>): Promise<[T, Setup]> {
  const seen: Setup = {};
  return [await store.run(seen, run), seen];
}

const SERVERS: [RegExp, string][] = [[/litespeed/i, "LiteSpeed"], [/openresty|nginx/i, "nginx"], [/apache/i, "Apache"], [/microsoft-iis/i, "IIS"], [/caddy/i, "Caddy"]];
/** Called for each page read. The first page is the site being checked, so what it says is kept. */
export function notice(headers: Headers, html: string) {
  const seen = store.getStore();
  if (!seen) return;
  const server = headers.get("server") || "";
  seen.server ??= SERVERS.find(([re]) => re.test(server))?.[1];
  if (/cloudflare/i.test(server) || headers.get("cf-ray")) seen.cdn ??= "Cloudflare";
  seen.app ??= /wp-content|wp-includes/.test(html) || /wp-json/.test(headers.get("link") || "") ? "WordPress"
    : /cdn\.shopify\.com/.test(html) || headers.get("x-shopid") ? "Shopify" : /static\.wixstatic\.com|static\.parastorage\.com/.test(html) ? "Wix" : /static1\.squarespace\.com/.test(html) ? "Squarespace" : undefined;
}
export const seenSetup = () => store.getStore() ?? {};
