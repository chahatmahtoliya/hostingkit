"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import SearchBox from "./SearchBox";
import Logo from "./Logo";
import Icon from "./Icon";

// The app frame: sidebar on the left, top bar and page on the right.
export default function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      {open && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className="column">
        <header id="top">
          <button type="button" className="icon-btn only-small" aria-label="Open menu" aria-expanded={open} aria-controls="side" onClick={() => setOpen(true)}><Icon name="menu" /></button>
          <span className="only-small"><Logo /></span>
          {path !== "/search" && <SearchBox />}
          <p className="hint">Press <kbd>Ctrl</kbd> <kbd>K</kbd> to search</p>
        </header>
        {children}
      </div>
    </div>
  );
}
