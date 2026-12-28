// The moving parts of components/Route.tsx: a visitor travels the line, and each stop does its job when they arrive.
import type { gsap as Gsap } from "gsap";

type G = typeof Gsap;

/** What one stop does: the name is typed, the signs point the way, the server lights up, the padlock shuts, the page fills in. */
export function act(g: G, stop: Element) {
  const node = stop.querySelector(":scope > .node")!, part = (c: string) => node.querySelectorAll(`.a-${c}`);
  // immediateRender off: a stop looks finished until its turn, then acts.
  const t = g.timeline({ defaults: { immediateRender: false } });
  t.fromTo(node, { scale: 1 }, { scale: 1.16, duration: 0.16, ease: "power2.out" }, 0)
    .to(node, { scale: 1, duration: 0.5, ease: "back.out(3)" }, 0.16)
    .fromTo(node.querySelector(".halo"), { scale: 1, opacity: 0.9 }, { scale: 1.75, opacity: 0, duration: 0.8, ease: "power2.out" }, 0.05);
  const draw = { strokeDasharray: 1, strokeDashoffset: 1 }, drawn = { strokeDashoffset: 0, clearProps: "strokeDasharray,strokeDashoffset" };
  switch ((stop as HTMLElement).dataset.stop) {
    case "name": t.fromTo(part("caret"), { x: -17 }, { x: 0, duration: 0.6, ease: "steps(6)" }, 0.1).fromTo(part("type"), draw, { ...drawn, duration: 0.6, ease: "steps(6)" }, 0.1).fromTo(part("caret"), { opacity: 1 }, { opacity: 0, duration: 0.01, repeat: 3, repeatDelay: 0.16, yoyo: true }, 0.75); break;
    case "dns": t.fromTo(part("arm")[0], { scaleX: 0, svgOrigin: "20 12" }, { scaleX: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.08).fromTo(part("arm")[1], { scaleX: 0, svgOrigin: "20 23" }, { scaleX: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.24); break;
    case "server": t.fromTo(part("led"), { fill: "#26152c" }, { fill: "#ffc83d", duration: 0.09, repeat: 4, yoyo: true, stagger: 0.12, clearProps: "fill" }, 0.05); break;
    case "padlock": t.fromTo(part("shackle"), { y: -6, rotation: -16, svgOrigin: "28 20" }, { y: 0, rotation: 0, duration: 0.42, ease: "bounce.out" }, 0.18); break;
    case "page": t.fromTo(part("line"), draw, { ...drawn, duration: 0.45, ease: "power2.inOut", stagger: 0.18 }, 0.1); break;
    case "email": t.fromTo(part("flap"), { scaleY: -0.55, svgOrigin: "20 11" }, { scaleY: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.22); break;
  }
  return t;
}

/** The whole trip, over and over with a rest between. Works across the page and down it. */
export function journey(g: G, route: HTMLElement) {
  const box = route.getBoundingClientRect();
  const at = (stop: Element) => { const r = stop.querySelector(":scope > .node")!.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }; };
  const stops = [...route.querySelectorAll<HTMLElement>(":scope > .stop")], fork = route.querySelector<HTMLElement>(".forks"), branch = route.querySelector<HTMLElement>(".branch");
  const [visitor, letter] = route.querySelectorAll<HTMLElement>(".packet");
  const names = (stop: Element) => stop.querySelectorAll(":scope > .stop-body > ul > li");
  const t = g.timeline({ repeat: -1, repeatDelay: 0.4, defaults: { ease: "power2.inOut" } });

  // Clear the line and put the visitor before the first stop.
  t.set(stops, { "--fill": 0 }, 0).set(names(route), { "--hl": 0 }, 0);
  if (fork) t.set(fork, { "--fork": 0 }, 0);
  t.set(visitor, { ...at(stops[0]), scale: 0, opacity: 1 }, 0).to(visitor, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 0.1);

  const arrive = (stop: Element, when: number) => {
    const list = names(stop);
    t.add(act(g, stop), when);
    if (list.length) t.fromTo(list, { "--hl": 0 }, { immediateRender: false, "--hl": 1, duration: 0.4, stagger: 0.1, ease: "power2.out" }, when + 0.15).to(list, { "--hl": 0, duration: 0.35, stagger: 0.05 }, when + 1.5);
  };
  let clock = 0.5;
  stops.forEach((stop, i) => {
    arrive(stop, clock);
    if (stop === fork && branch && letter) {
      // The email goes its own way while the visitor carries on.
      const from = at(fork), to = at(branch);
      t.set(letter, { ...from, opacity: 1, scale: 1 }, clock + 0.6)
        .to(letter, { ...to, duration: 0.8 }, clock + 0.6).to(fork, { "--fork": 1, duration: 0.8 }, clock + 0.6)
        .to(letter, { scale: 0, duration: 0.2 }, clock + 1.35);
      arrive(branch, clock + 1.35);
    }
    const next = stops[i + 1];
    // The visitor steps inside, so the picture can be seen moving, and comes out again to go on.
    t.to(visitor, { scale: 0, duration: 0.16, ease: "power2.in" }, clock - 0.1);
    if (!next) return;
    t.to(visitor, { scale: 1, duration: 0.25, ease: "back.out(2)" }, clock + 0.75).to(visitor, { ...at(next), duration: 0.85 }, clock + 0.75).to(stop, { "--fill": 1, duration: 0.85 }, clock + 0.75);
    clock += 1.6;
  });
  // The finished route stays a while, then the line runs out from the start.
  const end = clock + 3.2;
  t.to(stops, { "--fill": 0, duration: 0.45, stagger: 0.06 }, end);
  if (fork) t.to(fork, { "--fork": 0, duration: 0.45 }, end);
  return t;
}
