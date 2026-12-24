import type { Topic } from "@/content/types";

/** Guide topics in reading order. `types` are the hosting types each topic helps with. */
export const topics: { id: Topic; name: string; line: string; types?: string[] }[] = [
  { id: "start", name: "Start here", line: "From an idea to a live website, with nothing assumed." },
  { id: "buying", name: "Before you pay for hosting", line: "Renewal prices, refunds, hidden limits and what you really need." },
  { id: "compare", name: "Host against host", line: "First price, renewal, limits and a clear pick for each situation." },
  { id: "errors", name: "Fix an error", line: "What the message means, how to find the cause, and the change that clears it." },
  { id: "domains", name: "Domains and DNS", line: "Connect, transfer, renew and recover a domain." },
  { id: "email", name: "Email on your domain", line: "Set it up, keep it out of spam and move it safely." },
  { id: "wordpress", name: "WordPress, speed and moving", line: "Repair, speed up, back up and move a site." },
  { id: "vps", name: "Running your own server", line: "Choose, secure and look after a VPS." },
  { id: "deploy", name: "Putting an app online", line: "Next.js, Node, Django and Laravel, from free plans to your own server." },
  { id: "games", name: "Game servers", line: "Rent or run a server for your game: price, RAM, location and setup." },
];
