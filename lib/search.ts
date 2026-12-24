// Site search, shared by the suggestions box and the results page.
import { types, providers, glossary } from "./data";
import index from "@/lib/index";
import { tools, cats } from "./catalog";

// Words that express intent but don't narrow the results.
const STOP = new Set("a an the i my to for of in on is are what whats how do does can need want get find me best good top cheap cheapest affordable buy purchase order price pricing plan plans host hosting provider providers company near with and or vs check checker test tool".split(" "));
const BUY = /\b(buy|purchase|order|price|pricing|cheap|cheapest|affordable|best|plans?)\b/;
const REGION_WORDS: Record<string, RegExp> = { in: /\b(india|indian|mumbai|delhi|bangalore|bengaluru|chennai)\b/, apac: /\b(asia|apac|singapore|japan|australia)\b/, eu: /\b(europe|european|germany|uk|france)\b/, na: /\b(usa|us|america|canada)\b/ };
const hasWord = (text: string, w: string) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9])`).test(text);

export function search(raw: string) {
  const q = raw.toLowerCase().trim().slice(0, 200);
  const region = Object.keys(REGION_WORDS).find((r) => REGION_WORDS[r].test(q)) || "";
  const rest = region ? q.replace(REGION_WORDS[region], " ") : q;
  const matched = types.filter((t) => t.words.some((w) => hasWord(rest, w)));
  const tokens = rest.split(/[^a-z0-9.+-]+/).filter((w) => w.length > 1 && !STOP.has(w));
  const score = (title: string, text: string) => tokens.reduce((n, w) => n + (hasWord(title.toLowerCase(), w) ? 3 : hasWord(text.toLowerCase(), w) ? 1 : 0), 0);
  const rank = <T,>(items: T[], title: (x: T) => string, text: (x: T) => string) =>
    items.map((x) => [score(title(x), text(x)), x] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, x]) => x);

  // A provider is "named" by its full name or a distinctive word, never by a category word like "cloud".
  const common = new Set(["cloud", "web", "server", "servers", "services", "pages", "engine", "networks", "wp", ...types.flatMap((t) => t.words)]);
  const named = providers.filter((p) => {
    const name = p.name.toLowerCase();
    return hasWord(q, name) || tokens.some((w) => w.length > 2 && !common.has(w) && name.split(/[^a-z0-9]+/).some((part) => part.startsWith(w)));
  });
  const foundTools = rank(tools, (t) => `${t.name} ${t.id.replace(/-/g, " ")}`, (t) => `${cats[t.cat]} ${t.what}`);
  const generic = /\b(host|hosting|server|servers|provider|providers)\b/.test(q);
  let found = named.length ? named
    : matched.length ? providers.filter((p) => matched.some((t) => p.types.includes(t.id)))
    : region || generic || (BUY.test(q) && !tokens.length) ? providers
    : rank(providers, (p) => p.name, (p) => p.line);
  // "dns lookup" or "ssl checker" is a request for a tool, not for companies.
  if (!named.length && !BUY.test(q) && !generic && !region && /\b(check|checker|lookup|test|calculator|generator|validator|decoder|encoder|finder|scanner)\b/.test(q)) found = [];
  if (region) found = found.filter((p) => p.regions.includes(region));

  // Guides are found by whole words, or by the start of a longer one ("renew" finds "renewal").
  const near = (text: string, w: string) => hasWord(text, w) || (w.length > 3 && new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(text));
  const guides = index.guides.map((g) => {
    const title = g.title.toLowerCase(), text = `${g.tags} ${g.summary}`.toLowerCase();
    const hits = tokens.map((w) => (near(title, w) ? 3 : near(text, w) ? 2 : 0));
    // Matching more of the words counts for more than one strong match.
    return [hits.reduce<number>((a, b) => a + b, 0) + hits.filter(Boolean).length * 3, g] as const;
  }).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, g]) => g);

  return {
    region, types: matched, providers: found, buying: BUY.test(q),
    guides,
    tools: foundTools,
    terms: glossary.filter(([term]) => term.toLowerCase().split(/[^a-z0-9]+/).some((w) => w && tokens.includes(w))),
  };
}

export function suggestions(q: string): { label: string; kind: string; href: string }[] {
  const r = search(q);
  return [
    ...r.tools.slice(0, 2).map((t) => ({ label: t.name, kind: "Tool", href: `/tools/${t.id}` })),
    ...r.guides.slice(0, 3).map((g) => ({ label: g.title, kind: "Guide", href: `/guides/${g.id}` })),
    ...r.types.slice(0, 1).map((t) => ({ label: t.name, kind: "Hosting type", href: `/providers/${t.id}` })),
    ...r.providers.slice(0, 2).map((p) => ({ label: p.name, kind: "Provider", href: index.hosts.includes(p.id) ? `/hosts/${p.id}` : `/search?q=${encodeURIComponent(p.name)}` })),
  ].slice(0, 7);
}
