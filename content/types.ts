// Shapes for guides (content/guides/<id>.ts) and host profiles (content/hosts/<id>.ts).
// Rules for writing them are in content/README.md. Check with: npm run content
// Text fields marked "inline" accept **bold**, `code` and [link text](/path or https://...).

export type Topic = "start" | "buying" | "compare" | "domains" | "email" | "errors" | "vps" | "deploy" | "wordpress" | "games";

export type Block =
  | string // a paragraph (inline)
  | { h3: string }
  | { list: string[] } // inline
  | { steps: string[] } // numbered, inline
  | { table: { head: string[]; rows: string[][]; caption?: string } } // cells are inline
  | { code: string; label?: string } // label says where it goes: "Terminal", "/etc/nginx/sites-available/app", "DNS record"
  | { tip: string } // inline
  | { warn: string } // inline: data loss, downtime, lock-out, money
  | { tool: string; why: string }; // a tool id on this site, and what to look for in its result

export type Source = { label: string; url: string; nofollow?: true }; // nofollow: a page we examined but don't vouch for

export type Guide = {
  id: string;
  topic: Topic;
  title: string; // the H1
  seoTitle: string; // up to 60 characters, search words first, no brand
  description: string; // 110 to 158 characters, says what the reader gets
  question: string; // the way a person actually asks it
  answer: string; // inline, 35 to 75 words: the complete answer, before any detail
  tags: string; // space-separated extra search words, including error codes and common misspellings
  updated: string; // YYYY-MM-DD
  sections: { h: string; body: Block[] }[];
  faq: [string, string][]; // real follow-up questions not answered above; answer is inline
  tools: string[]; // tool ids
  related: string[]; // guide ids
  hosts?: string[]; // host ids discussed
  sources: Source[]; // pages actually opened while writing
};

export type HostPrice = {
  plan: string;
  intro: string; // what you pay at first, with currency and unit: "$1.99/mo"
  renews: string; // what it becomes, or "Same price"
  term: string; // "48 months prepaid", "Hourly, no contract"
  includes?: string; // the two or three limits that matter
};

export type Host = {
  id: string; // same id as in lib/data.ts
  seoTitle: string;
  description: string;
  checked: string; // YYYY-MM-DD the facts were read
  verdict: string; // inline, 35 to 80 words: who should buy this, who should not, and the one thing to know
  goodFor: string[];
  notFor: string[];
  priceNote: string; // inline: currency, region, tax, what the promo depends on
  prices: HostPrice[]; // empty when the provider publishes none
  priceUrl: string;
  facts: { label: string; value: string; url?: string }[]; // refund, data centres, backups, uptime promise, support, payment
  sections: { h: string; body: Block[] }[]; // the things a buyer finds out too late
  faq: [string, string][];
  alternatives: { id: string; why: string }[]; // other host ids
  related: string[]; // guide ids
  sources: Source[];
};
