// Small line icons, one per tool category plus the few used by the app frame.
const PATHS: Record<string, string> = {
  domain: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18",
  network: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  web: "M4 12h4l3-7 4 14 3-7h2",
  security: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  email: "M3 6h18v12H3zM3 7l9 7 9-7",
  seo: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  social: "M18 5a2 2 0 1 0 .01 0M6 12a2 2 0 1 0 .01 0M18 19a2 2 0 1 0 .01 0M8 11l8-5M8 13l8 5",
  perf: "M13 3L5 14h6l-1 7 8-11h-6z",
  dev: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  writing: "M5 6V4h14v2M12 4v16M9 20h6",
  calc: "M6 3h12v18H6zM9 7h6M9 12h.01M15 12h.01M9 16h.01M15 16h.01",
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  tools: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  providers: "M4 7l8-4 8 4-8 4zM4 12l8 4 8-4M4 17l8 4 8-4",
  guides: "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  sidebar: "M4 5h16v14H4zM10 5v14",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6L6 18",
};

export default function Icon({ name }: { name: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
