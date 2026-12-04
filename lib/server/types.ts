import type { Result } from "../result";

export type Input = Record<string, string | undefined>;
/** Optional keys and the Cloudflare Browser Rendering binding. */
export type Env = { BROWSER?: unknown; PAGESPEED_API_KEY?: string; SAFE_BROWSING_API_KEY?: string };
export type Handlers = Record<string, (input: Input, env: Env) => Promise<Result>>;
