"use client";
import { useEffect, useRef, useState } from "react";

/** The subject cards. Their pictures draw once, when the cards first come into view. */
export default function Cards({ children }: { children: React.ReactNode }) {
  const [seen, setSeen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); watch.disconnect(); } }, { rootMargin: "0px 0px -120px" });
    watch.observe(list.current!);
    return () => watch.disconnect();
  }, []);
  return <ul ref={list} className={seen ? "cards seen" : "cards"}>{children}</ul>;
}
