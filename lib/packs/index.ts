// Gathers the packs so the catalogue, reasons and browser code can each take their part.
import type { Pack } from "./def";
import { seoPack } from "./seo";
import { socialPack } from "./social";
import { textPack } from "./text";
import { devPack } from "./dev";
import { securityPack } from "./security";
import { calcPack } from "./calc";
import { mailPack } from "./mail";
import { hostingPack } from "./hosting";

const packs: Pack[] = [...hostingPack, ...seoPack, ...socialPack, ...textPack, ...devPack, ...securityPack, ...calcPack, ...mailPack];

export const packTools = packs.map(({ id, cat, run, name, inputs, what, when, read }) => ({ id, cat, run, name, inputs, what, when, read }));
export const packWhy = Object.fromEntries(packs.map((p) => [p.id, p.why]));
export const packLocal = Object.fromEntries(packs.flatMap((p) => (p.fn ? [[p.id, p.fn] as const] : [])));
