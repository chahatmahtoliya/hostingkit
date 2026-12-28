// Server tools added to match MxToolbox's commands. Their code is in lib/server/mail.ts.
import { f, type Pack } from "./def";

const server = (cat: string, id: string, name: string, what: string, when: string, read: string, why: string): Pack =>
  ({ id, cat, run: "server", name, inputs: [f("domain", "Domain", "example.com")], what, when, read, why });

export const mailPack: Pack[] = [
  server("email", "email-health", "Email Health Report", "Checks receiving, sender proof, block lists and extras for a domain in one report.", "When email isn't arriving, goes to spam, or after changing provider.",
    "Start with the first item under “What to fix” and work down. It reads DNS and block lists; it doesn't send a test email.", "Email problems usually have several small causes. Seeing them together stops you fixing one and missing the rest."),
  server("email", "microsoft-sender", "Microsoft Sender Requirements Checker", "Checks the DNS rules Outlook, Hotmail and Live set for bulk senders.", "Before sending newsletters or many automated emails.",
    "DNS can only show part of it, so also read the list of things to check yourself.", "Mail from high-volume senders that fails these rules can be refused outright."),
  server("domain", "a-lookup", "A Record Lookup", "Shows the IPv4 addresses a name points to.", "After pointing a domain at a server.",
    "The address should be your host's or your CDN's. New changes can take a while to appear everywhere.", "A wrong or old A record sends every visitor to the wrong server."),
  server("domain", "aaaa-lookup", "AAAA Record Lookup", "Shows the IPv6 addresses a name points to.", "When checking IPv6 support, or if only some visitors can't connect.",
    "Having none is common and fine. A wrong one is worse than none.", "A stale AAAA record can break your site only for people on IPv6, which is hard to spot."),
];
