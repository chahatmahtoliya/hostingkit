"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { loadMotion, motion } from "@/lib/motion";

/** Movement shared by every page: the way in to a new page, and icons that draw themselves when they come into view. */
export default function Motion() {
  const path = usePathname();
  const last = useRef(path);

  useEffect(() => {
    // Wait for a quiet moment. Safari has no requestIdleCallback.
    if (!("requestIdleCallback" in window)) { const t = setTimeout(loadMotion, 600); return () => clearTimeout(t); }
    const t = requestIdleCallback(() => loadMotion(), { timeout: 2000 });
    return () => cancelIdleCallback(t);
  }, []);

  useLayoutEffect(() => {
    const g = motion();
    if (last.current === path || !g) return;
    last.current = path;
    const ctx = g.context(() => {
      g.from("#main", { opacity: 0, duration: 0.24, ease: "power1.out", clearProps: "opacity" });
      // The picture rises from behind the lower edge of the coloured band.
      const art = document.querySelector(".page-head .art");
      if (art) g.from(art, { yPercent: 60, duration: 0.7, ease: "power3.out", clearProps: "transform" });
    });
    return () => ctx.revert();
  }, [path]);

  useEffect(() => {
    last.current = path;
    const icons = document.querySelectorAll<SVGPathElement>("#main .has-icon .icon path");
    if (!icons.length || !("IntersectionObserver" in window)) return;
    const eye = new IntersectionObserver((seen) => {
      const g = motion();
      seen.filter((x) => x.isIntersecting).forEach((x, i) => {
        eye.unobserve(x.target);
        const line = x.target as SVGPathElement, long = line.getTotalLength();
        g?.fromTo(line, { strokeDasharray: long, strokeDashoffset: long }, { strokeDashoffset: 0, duration: 0.9, delay: i * 0.05, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset" });
      });
    }, { threshold: 0.6 });
    icons.forEach((x) => eye.observe(x));
    return () => eye.disconnect();
  }, [path]);
  return null;
}
