import { getCloudflareContext } from "@opennextjs/cloudflare";
import { handlers } from "@/lib/server";
import { watch } from "@/lib/server/setup";
import { UserError } from "@/lib/result";
import type { Env, Input } from "@/lib/server/types";

type RateLimiter = { limit(o: { key: string }): Promise<{ success: boolean }> };
type Bindings = Env & { RATE_LIMITER?: RateLimiter };

// Backup limit for when the Cloudflare binding isn't present (for example "next dev").
const seen = new Map<string, number[]>();
function localLimit(key: string, max = 30) {
  const now = Date.now();
  if (seen.size > 5000) seen.clear();
  const hits = (seen.get(key) || []).filter((t) => now - t < 60_000);
  hits.push(now);
  seen.set(key, hits);
  return hits.length <= max;
}

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!Object.hasOwn(handlers, id)) return reply({ error: "That tool doesn't exist." }, 404);

  // Only this site's own pages may use the tools.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return reply({ error: "Requests from other sites aren't allowed." }, 403);

  let env: Bindings = {};
  try { env = (await getCloudflareContext({ async: true })).env as unknown as Bindings; } catch { /* plain Node */ }
  env = { ...env, PAGESPEED_API_KEY: env.PAGESPEED_API_KEY || process.env.PAGESPEED_API_KEY, SAFE_BROWSING_API_KEY: env.SAFE_BROWSING_API_KEY || process.env.SAFE_BROWSING_API_KEY };

  const ip = request.headers.get("cf-connecting-ip") || "local";
  const allowed = env.RATE_LIMITER ? (await env.RATE_LIMITER.limit({ key: ip })).success : localLimit(ip);
  if (!allowed) return reply({ error: "Too many checks in a short time. Wait a minute and try again." }, 429);

  const raw = await request.text();
  if (raw.length > 60_000) return reply({ error: "That input is too large." }, 413);
  const input: Input = {};
  try {
    for (const [k, v] of Object.entries(JSON.parse(raw || "{}"))) if (typeof v === "string") input[k] = v;
  } catch {
    return reply({ error: "The request couldn't be read." }, 400);
  }

  try {
    const [data, setup] = await watch(() => handlers[id](input, env));
    return reply({ ...data, setup });
  } catch (e) {
    if (e instanceof UserError) return reply({ error: e.message }, 422);
    console.error(id, e);
    return reply({ error: "This check failed unexpectedly. Try again, or try another address." }, 500);
  }
}
