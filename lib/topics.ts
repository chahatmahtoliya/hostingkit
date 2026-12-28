import type { Topic } from "@/content/types";

/** Guide topics in reading order. `types` are the hosting types each topic helps with.
 *  `main` is the guide every other guide in the topic links to in its text. Errors have none: each links to the next likely error. */
export const topics: { id: Topic; name: string; line: string; types?: string[]; main?: string }[] = [
  { id: "start", main: "start-here", name: "Start here", line: "From an idea to a live website, with nothing assumed." },
  { id: "buying", main: "best-web-hosting", name: "Before you pay for hosting", line: "Renewal prices, refunds, hidden limits and what you really need." },
  { id: "compare", main: "best-web-hosting", name: "Host against host", line: "First price, renewal, limits and a clear pick for each situation." },
  { id: "errors", name: "Fix an error", line: "What the message means, how to find the cause, and the change that clears it." },
  { id: "domains", main: "connect-domain-to-hosting", name: "Domains and DNS", line: "Connect, transfer, renew and recover a domain." },
  { id: "email", main: "email-going-to-spam", name: "Email on your domain", line: "Set it up, keep it out of spam and move it safely." },
  { id: "wordpress", main: "wordpress-hosting", name: "WordPress, speed and moving", line: "Repair, speed up, back up and move a site." },
  { id: "vps", main: "choose-a-vps", name: "Running your own server", line: "Choose, secure and look after a VPS." },
  { id: "deploy", main: "deploy-nextjs", name: "Putting an app online", line: "Next.js, Node, Django and Laravel, from free plans to your own server." },
  { id: "games", main: "game-server-hosting", name: "Game servers", line: "Rent or run a server for your game: price, RAM, location and setup." },
];
