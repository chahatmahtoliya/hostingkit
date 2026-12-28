// GSAP arrives after the page has loaded, so it never holds up a first view.
// Until it is here, and for people who ask for less motion, everything simply appears in its final state.
import type { gsap as Gsap } from "gsap";

let lib: typeof Gsap | undefined;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const loadMotion = () => { if (!lib && !calm()) import("gsap").then((m) => { lib = m.gsap; }, () => {}); };
export const motion = () => (calm() ? undefined : lib);
