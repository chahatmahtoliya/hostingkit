// GSAP arrives after the page has loaded, so it never holds up a first view.
// Until it is here, and for people who ask for less motion, everything simply appears in its final state.
import type { gsap as Gsap } from "gsap";

let lib: typeof Gsap | undefined;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Resolves to the library, or to nothing when it can't load or the visitor asks for less motion. */
export const loadMotion = async () => { if (!lib && !calm()) try { lib = (await import("gsap")).gsap; } catch { /* the page works without it */ } return motion(); };
export const motion = () => (calm() ? undefined : lib);
