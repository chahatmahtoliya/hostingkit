// Every tool: inputs and plain-language explanation.
// run: "server" = /api/tools/<id>, "local" = runs in the browser, "guide" = explanation and links only.
export type Field = { name: string; label: string; placeholder: string; type?: string; value?: string; optional?: boolean; options?: string[] };
export type Tool = { id: string; cat: string; run: "server" | "local" | "guide"; name: string; inputs: Field[]; what: string; when: string; read: string };

import { packTools } from "./packs";

export const cats: Record<string, string> = {
  "domain": "Domains and DNS",
  "network": "Server and network",
  "web": "Website response",
  "security": "Security",
  "email": "Email",
  "seo": "SEO",
  "social": "Social media",
  "perf": "Speed and technology",
  "dev": "Developer helpers",
  "writing": "Writing and text",
  "calc": "Calculators"
};

export const tools: Tool[] = [
  {
    "id": "domain-availability",
    "cat": "domain",
    "run": "server",
    "name": "Domain Availability Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Tells you whether a web address is already taken.",
    "when": "Before you buy a domain.",
    "read": "“Appears available” means no registration record was found. A registrar has the final word, and some names are reserved or premium priced."
  },
  {
    "id": "whois",
    "cat": "domain",
    "run": "server",
    "name": "WHOIS Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the public registration record of a domain: who it was bought through and key dates.",
    "when": "To see where a domain is registered or when it runs out.",
    "read": "Owner names are usually hidden for privacy. That is normal."
  },
  {
    "id": "dns-lookup",
    "cat": "domain",
    "run": "server",
    "name": "DNS Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      },
      {
        "name": "type",
        "label": "Record type",
        "placeholder": "",
        "type": "select",
        "options": [
          "All",
          "A",
          "AAAA",
          "CNAME",
          "MX",
          "NS",
          "TXT",
          "SOA",
          "CAA"
        ]
      }
    ],
    "what": "Shows the DNS records, the instructions that say where a domain's website and email live.",
    "when": "When a site or email isn't reaching the right place.",
    "read": "A and AAAA are server addresses, MX is email, NS is who manages the DNS."
  },
  {
    "id": "dns-propagation",
    "cat": "domain",
    "run": "server",
    "name": "DNS Propagation Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      },
      {
        "name": "type",
        "label": "Record type",
        "placeholder": "",
        "type": "select",
        "options": [
          "A",
          "AAAA",
          "CNAME",
          "MX",
          "NS",
          "TXT"
        ]
      }
    ],
    "what": "Asks several large public DNS services for the same record.",
    "when": "After changing DNS, to see whether the change has spread.",
    "read": "Different answers can mean the change is still spreading, usually within hours. Large sites also give different answers on purpose."
  },
  {
    "id": "reverse-dns",
    "cat": "domain",
    "run": "server",
    "name": "Reverse DNS Lookup",
    "inputs": [
      {
        "name": "ip",
        "label": "IP address",
        "placeholder": "8.8.8.8"
      }
    ],
    "what": "Finds the name attached to an IP address.",
    "when": "Mostly when setting up a mail server.",
    "read": "Many addresses have no name. Mail servers should have one."
  },
  {
    "id": "ns-check",
    "cat": "domain",
    "run": "server",
    "name": "NS Record Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows which nameservers control a domain's DNS.",
    "when": "To find out where to edit DNS records.",
    "read": "Edit records at the company these names belong to, which may not be your registrar."
  },
  {
    "id": "mx-check",
    "cat": "domain",
    "run": "server",
    "name": "MX Record Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows which servers receive email for a domain.",
    "when": "When email isn't arriving.",
    "read": "Lower priority numbers are tried first. No records usually means the domain can't receive mail properly."
  },
  {
    "id": "cname-check",
    "cat": "domain",
    "run": "server",
    "name": "CNAME Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Name to check",
        "placeholder": "www.example.com"
      }
    ],
    "what": "Shows whether a name is an alias pointing at another name.",
    "when": "When connecting a subdomain to a hosted service.",
    "read": "A bare domain such as example.com normally has no CNAME."
  },
  {
    "id": "txt-check",
    "cat": "domain",
    "run": "server",
    "name": "TXT Record Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the text notes published in a domain's DNS.",
    "when": "To confirm a verification code or email security record is in place.",
    "read": "Entries starting v=spf1 control who may send your email."
  },
  {
    "id": "domain-age",
    "cat": "domain",
    "run": "server",
    "name": "Domain Age Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows how long ago a domain was first registered.",
    "when": "To judge how established a website is.",
    "read": "A very new domain asking for money deserves caution. Age alone proves nothing."
  },
  {
    "id": "domain-expiry",
    "cat": "domain",
    "run": "server",
    "name": "Domain Expiry Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows when a domain registration runs out.",
    "when": "To avoid losing your own domain.",
    "read": "Renew well before the date and turn on auto-renew."
  },
  {
    "id": "subdomain-finder",
    "cat": "domain",
    "run": "server",
    "name": "Subdomain Finder",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Lists subdomains that appear in public security certificate logs.",
    "when": "To review what your own domain exposes.",
    "read": "Some listed names may no longer exist, and names without certificates won't appear."
  },
  {
    "id": "website-down",
    "cat": "network",
    "run": "server",
    "name": "Website Down Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Visits a site from this server to see whether it responds.",
    "when": "When a site won't open and you want to know if it's just you.",
    "read": "If it is up here but not for you, try another browser or network."
  },
  {
    "id": "ping",
    "cat": "network",
    "run": "server",
    "name": "Ping Test",
    "inputs": [
      {
        "name": "host",
        "label": "Domain or IP address",
        "placeholder": "example.com"
      }
    ],
    "what": "Times how long it takes to open a connection to a server.",
    "when": "To check whether a server is reachable and how far away it feels.",
    "read": "Lower is faster. This times a web connection rather than a classic ping, measured from our hosting network, not from your computer."
  },
  {
    "id": "traceroute",
    "cat": "network",
    "run": "guide",
    "name": "Traceroute",
    "inputs": [],
    "what": "Traceroute shows the network stops between your computer and a server.",
    "when": "To find where a connection slows or stops.",
    "read": "Our hosting platform can't run traceroute, and a trace from your own computer is more useful anyway. On Windows, open Command Prompt and type: tracert example.com. On Mac or Linux, open Terminal and type: traceroute example.com. Stars mean a stop chose not to answer, which is common."
  },
  {
    "id": "port-check",
    "cat": "network",
    "run": "server",
    "name": "Port Checker",
    "inputs": [
      {
        "name": "host",
        "label": "Domain or IP address",
        "placeholder": "example.com"
      },
      {
        "name": "port",
        "label": "Port number",
        "placeholder": "443",
        "type": "number",
        "value": "443"
      }
    ],
    "what": "Tests whether one network door (port) on a server accepts connections.",
    "when": "When setting up a server or firewall. 80 and 443 serve websites, 22 is SSH.",
    "read": "Closed or filtered means nothing answered. Port 25 and servers behind Cloudflare can't be tested from here. Only test servers you run or have permission to test."
  },
  {
    "id": "open-ports",
    "cat": "network",
    "run": "server",
    "name": "Open Port Scanner",
    "inputs": [
      {
        "name": "host",
        "label": "Domain or IP address",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks a short list of common ports on one server.",
    "when": "To review what your own server exposes to the internet.",
    "read": "Close anything you don't need. Only scan servers you run or have permission to test."
  },
  {
    "id": "ip-lookup",
    "cat": "network",
    "run": "server",
    "name": "IP Lookup",
    "inputs": [
      {
        "name": "ip",
        "label": "IP address",
        "placeholder": "8.8.8.8"
      }
    ],
    "what": "Shows who an IP address belongs to.",
    "when": "To identify an address seen in your logs.",
    "read": "It identifies a network company, not a person."
  },
  {
    "id": "my-ip",
    "cat": "network",
    "run": "local",
    "name": "What Is My IP",
    "inputs": [],
    "what": "Shows the public internet address your connection uses.",
    "when": "When a service asks for your IP, for example to allow it through a firewall.",
    "read": "It can change over time. A VPN changes it too."
  },
  {
    "id": "ip-location",
    "cat": "network",
    "run": "server",
    "name": "IP Location Finder",
    "inputs": [
      {
        "name": "ip",
        "label": "IP address",
        "placeholder": "8.8.8.8"
      }
    ],
    "what": "Estimates where an IP address is.",
    "when": "For a rough idea of where traffic comes from.",
    "read": "Only approximate. It can be wrong by a city or a country and never shows a home address."
  },
  {
    "id": "hosting-checker",
    "cat": "network",
    "run": "server",
    "name": "Hosting Provider Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Works out which company's network a website runs on.",
    "when": "To find out who hosts a site.",
    "read": "If the site sits behind a CDN such as Cloudflare, you'll see the CDN and not the real host."
  },
  {
    "id": "reverse-ip",
    "cat": "network",
    "run": "server",
    "name": "Reverse IP Lookup",
    "inputs": [
      {
        "name": "host",
        "label": "Domain or IP address",
        "placeholder": "example.com"
      }
    ],
    "what": "Lists other domains known to use the same IP address.",
    "when": "To see who shares your server.",
    "read": "The list is incomplete and the free source allows only a limited number of lookups a day."
  },
  {
    "id": "server-headers",
    "cat": "web",
    "run": "server",
    "name": "Server Header Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Shows the hidden information a web server sends with a page.",
    "when": "When debugging caching, redirects or server settings.",
    "read": "Browsers use these headers. Visitors never see them."
  },
  {
    "id": "status-code",
    "cat": "web",
    "run": "server",
    "name": "HTTP Status Code Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Shows the number a server answers with for a page.",
    "when": "To confirm a page loads or to see why it fails.",
    "read": "200 is fine, 301 and 302 redirect, 404 is not found, 500 and above is a server fault."
  },
  {
    "id": "redirects",
    "cat": "web",
    "run": "server",
    "name": "Redirect Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Follows each hop from one address to the final page.",
    "when": "After moving pages or switching to HTTPS.",
    "read": "One hop is ideal. Long chains slow pages and loops break them."
  },
  {
    "id": "response-time",
    "cat": "web",
    "run": "server",
    "name": "Server Response Time Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Times how quickly a server starts answering.",
    "when": "To check whether slowness comes from the server.",
    "read": "Measured from where this tool is hosted. Under about 600 ms to the first byte is reasonable."
  },
  {
    "id": "ssl-check",
    "cat": "security",
    "run": "server",
    "name": "SSL Certificate Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Examines the certificate behind the browser padlock.",
    "when": "After installing SSL, or when browsers show warnings.",
    "read": "It should be trusted, cover your domain and not be expired. For some sites the details come from the public certificate log instead of the server itself; the result says which."
  },
  {
    "id": "ssl-expiry",
    "cat": "security",
    "run": "server",
    "name": "SSL Expiry Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows how many days the certificate has left.",
    "when": "To renew before visitors see a warning.",
    "read": "Free certificates usually renew themselves. Act if under 14 days remain."
  },
  {
    "id": "https-check",
    "cat": "security",
    "run": "server",
    "name": "HTTPS Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks that the site works securely and sends insecure visitors to the secure version.",
    "when": "After turning on SSL.",
    "read": "All checks should pass."
  },
  {
    "id": "mixed-content",
    "cat": "security",
    "run": "server",
    "name": "Mixed Content Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Finds files a secure page still loads insecurely.",
    "when": "When the padlock is missing or images don't show.",
    "read": "Change each http:// address listed to https://."
  },
  {
    "id": "security-headers",
    "cat": "security",
    "run": "server",
    "name": "Security Headers Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Checks for browser protection settings a server should send.",
    "when": "To harden your own site.",
    "read": "Missing headers are improvements to make, not proof the site was attacked."
  },
  {
    "id": "blacklist",
    "cat": "security",
    "run": "server",
    "name": "Blacklist Checker",
    "inputs": [
      {
        "name": "host",
        "label": "Domain or IP address",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether a server's address is on spam block lists.",
    "when": "When your emails bounce or land in spam.",
    "read": "If listed, fix the cause first, then ask that list to remove you."
  },
  {
    "id": "safe-browsing",
    "cat": "security",
    "run": "server",
    "name": "Malware / Safe Browsing Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Checks an address against Google's list of dangerous sites.",
    "when": "Before trusting an unfamiliar link.",
    "read": "No match is not a guarantee of safety."
  },
  {
    "id": "password-strength",
    "cat": "security",
    "run": "local",
    "name": "Password Strength Checker",
    "inputs": [
      {
        "name": "password",
        "label": "Password",
        "placeholder": "Type a password",
        "type": "password"
      }
    ],
    "what": "Estimates how hard a password is to guess.",
    "when": "When choosing a password.",
    "read": "Long and unique beats complicated. Your password stays in your browser."
  },
  {
    "id": "data-breach",
    "cat": "security",
    "run": "local",
    "name": "Data Breach Checker",
    "inputs": [
      {
        "name": "password",
        "label": "Password to check",
        "placeholder": "Type a password",
        "type": "password"
      }
    ],
    "what": "Checks whether a password has appeared in known leaks.",
    "when": "To decide whether to change a password.",
    "read": "Only the first 5 characters of a scrambled fingerprint are sent, never the password. To check an email address, use haveibeenpwned.com."
  },
  {
    "id": "spf",
    "cat": "email",
    "run": "server",
    "name": "SPF Record Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks the list of servers allowed to send email as your domain.",
    "when": "When setting up email.",
    "read": "There must be exactly one SPF record. Ending in -all or ~all is good, +all is dangerous."
  },
  {
    "id": "dkim",
    "cat": "email",
    "run": "server",
    "name": "DKIM Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      },
      {
        "name": "selector",
        "label": "Selector (optional)",
        "placeholder": "google",
        "optional": true
      }
    ],
    "what": "Looks for the public key used to sign your email.",
    "when": "To confirm email signing is set up.",
    "read": "Your email provider tells you the selector. Not finding a common one doesn't prove DKIM is missing."
  },
  {
    "id": "dmarc",
    "cat": "email",
    "run": "server",
    "name": "DMARC Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks the rule telling inboxes what to do with fake email from your domain.",
    "when": "To protect your domain from being impersonated.",
    "read": "p=none only watches. quarantine or reject actually protects."
  },
  {
    "id": "deliverability",
    "cat": "email",
    "run": "server",
    "name": "Email Deliverability Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Runs the main DNS checks that affect whether email reaches inboxes.",
    "when": "When mail goes to spam.",
    "read": "Fix red items first. Content and sending habits matter too and aren't tested here."
  },
  {
    "id": "email-validator",
    "cat": "email",
    "run": "server",
    "name": "Email Validator",
    "inputs": [
      {
        "name": "email",
        "label": "Email address",
        "placeholder": "name@example.com",
        "type": "email"
      }
    ],
    "what": "Checks that an address is well formed and its domain can receive mail.",
    "when": "To catch typos before sending.",
    "read": "It can't tell whether that exact mailbox exists."
  },
  {
    "id": "smtp-test",
    "cat": "email",
    "run": "server",
    "name": "SMTP Test",
    "inputs": [
      {
        "name": "host",
        "label": "Outgoing mail server",
        "placeholder": "smtp.gmail.com"
      }
    ],
    "what": "Connects to a mail server on the ports used for sending (587 and 465). No email is sent and no password is asked.",
    "when": "When an app or email program can't send mail.",
    "read": "One working port is enough. Port 25 can't be tested from our hosting platform."
  },
  {
    "id": "email-header",
    "cat": "email",
    "run": "local",
    "name": "Email Header Analyzer",
    "inputs": [
      {
        "name": "text",
        "label": "Email headers",
        "placeholder": "In Gmail: open the message, choose “Show original”, copy everything",
        "type": "textarea"
      }
    ],
    "what": "Turns technical email headers into a readable summary.",
    "when": "To investigate a suspicious or delayed message.",
    "read": "A failed SPF, DKIM or DMARC result is a warning sign. Headers stay in your browser."
  },
  {
    "id": "disposable-email",
    "cat": "email",
    "run": "server",
    "name": "Disposable Email Checker",
    "inputs": [
      {
        "name": "email",
        "label": "Email address",
        "placeholder": "name@example.com",
        "type": "email"
      }
    ],
    "what": "Checks whether an address uses a known throwaway service.",
    "when": "To filter fake sign-ups.",
    "read": "The list covers common services only."
  },
  {
    "id": "meta-tags",
    "cat": "seo",
    "run": "server",
    "name": "Meta Tag Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Shows the title and description search engines read.",
    "when": "Before publishing a page.",
    "read": "Aim for a title under about 60 characters and a description under about 160."
  },
  {
    "id": "robots",
    "cat": "seo",
    "run": "server",
    "name": "Robots.txt Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Reads the file that tells search robots which pages to skip.",
    "when": "When a site isn't appearing in search.",
    "read": "“Disallow: /” under “User-agent: *” blocks the whole site."
  },
  {
    "id": "sitemap",
    "cat": "seo",
    "run": "server",
    "name": "Sitemap Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Finds and reads the list of pages offered to search engines.",
    "when": "After launching or restructuring a site.",
    "read": "Every address listed should be a working page."
  },
  {
    "id": "canonical",
    "cat": "seo",
    "run": "server",
    "name": "Canonical Tag Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Shows which address a page declares as its original.",
    "when": "When the same content appears at several addresses.",
    "read": "It should usually point to the page itself."
  },
  {
    "id": "broken-links",
    "cat": "seo",
    "run": "server",
    "name": "Broken Link Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Tests up to 20 links found on one page.",
    "when": "To tidy up a page.",
    "read": "Some sites refuse automated visits, so check “blocked” links by hand."
  },
  {
    "id": "backlinks",
    "cat": "seo",
    "run": "guide",
    "name": "Backlink Checker",
    "inputs": [],
    "what": "Backlinks are links from other websites to yours.",
    "when": "To understand who recommends your site.",
    "read": "Finding them needs a crawl of the whole web, which this site doesn't have. These free tools do."
  },
  {
    "id": "keyword-density",
    "cat": "seo",
    "run": "local",
    "name": "Keyword Density Checker",
    "inputs": [
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Counts the words and phrases used most in your text.",
    "when": "To spot overused words.",
    "read": "There is no ideal percentage. Write for readers."
  },
  {
    "id": "mobile-friendly",
    "cat": "seo",
    "run": "server",
    "name": "Mobile Friendly Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Checks a page's settings that matter on phones.",
    "when": "Before launching a page.",
    "read": "This reads the page's code. Use the screenshot tool to see the phone layout."
  },
  {
    "id": "schema",
    "cat": "seo",
    "run": "server",
    "name": "Schema Markup Validator",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Reads the structured data that helps search engines show rich results.",
    "when": "After adding product, article or FAQ markup.",
    "read": "This checks the format is readable. Use Google's Rich Results Test for eligibility."
  },
  {
    "id": "open-graph",
    "cat": "seo",
    "run": "server",
    "name": "Open Graph Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Shows the preview details used when a link is shared.",
    "when": "Before sharing a page on social media.",
    "read": "Include a title, description and image."
  },
  {
    "id": "google-index",
    "cat": "seo",
    "run": "server",
    "name": "Google Index Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Checks for things that would keep a page out of Google and links to the live answer.",
    "when": "When a page doesn't show up in search.",
    "read": "Only Google knows whether a page is indexed. Use the search link or Search Console to confirm."
  },
  {
    "id": "hreflang",
    "cat": "seo",
    "run": "server",
    "name": "Hreflang Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Lists the language and country versions a page declares.",
    "when": "On multilingual sites.",
    "read": "Each version should list all the others and itself. A single-language site needs none."
  },
  {
    "id": "noindex",
    "cat": "seo",
    "run": "server",
    "name": "Noindex Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Checks whether a page asks search engines to leave it out.",
    "when": "When a page is missing from search.",
    "read": "Remove noindex if you want the page found."
  },
  {
    "id": "page-speed",
    "cat": "perf",
    "run": "server",
    "name": "Page Speed Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Runs Google's PageSpeed test for mobile.",
    "when": "To find what makes a page slow.",
    "read": "90 and above is good, under 50 is poor. Takes up to a minute."
  },
  {
    "id": "tech-stack",
    "cat": "perf",
    "run": "server",
    "name": "Tech Stack Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Guesses which software a website is built with.",
    "when": "Out of curiosity or when planning a similar site.",
    "read": "Based on visible clues, so some tools go unnoticed."
  },
  {
    "id": "wp-theme",
    "cat": "perf",
    "run": "server",
    "name": "WordPress Theme Detector",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Finds the theme a WordPress site uses.",
    "when": "When you like a site's design.",
    "read": "Renamed or heavily customised themes may not be recognisable."
  },
  {
    "id": "cdn-check",
    "cat": "perf",
    "run": "server",
    "name": "CDN Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Looks for a content delivery network, which serves files from places near visitors.",
    "when": "To confirm your CDN is switched on.",
    "read": "No clues found doesn't prove there is none."
  },
  {
    "id": "page-size",
    "cat": "perf",
    "run": "server",
    "name": "Page Size Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Adds up the size of a page and the images, scripts and styles it names.",
    "when": "To make a page lighter, especially for mobile data.",
    "read": "Under about 2 MB is comfortable. Fonts, videos and files added by scripts are not counted."
  },
  {
    "id": "screenshot",
    "cat": "perf",
    "run": "server",
    "name": "Website Screenshot Tool",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      },
      {
        "name": "device",
        "label": "Screen",
        "placeholder": "",
        "type": "select",
        "options": [
          "Desktop",
          "Mobile"
        ]
      }
    ],
    "what": "Takes a picture of a web page.",
    "when": "To see how a page looks elsewhere.",
    "read": "Login walls and pop-ups appear as a new visitor would see them."
  },
  {
    "id": "cookies",
    "cat": "security",
    "run": "server",
    "name": "Cookie Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Lists cookies, small files a site stores in your browser, that the server sets on first visit.",
    "when": "To review your site's privacy.",
    "read": "Cookies added later by scripts, such as analytics, are not seen."
  },
  {
    "id": "favicon",
    "cat": "perf",
    "run": "server",
    "name": "Favicon Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Page address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Finds the small icon shown in browser tabs.",
    "when": "When your icon isn't appearing.",
    "read": "Browsers cache icons, so changes can take a while."
  },
  {
    "id": "json",
    "cat": "dev",
    "run": "local",
    "name": "JSON Validator / Formatter",
    "inputs": [
      {
        "name": "text",
        "label": "JSON",
        "placeholder": "{\"name\":\"example\"}",
        "type": "textarea"
      }
    ],
    "what": "Checks JSON, a common data format, and lays it out neatly.",
    "when": "When an app rejects a file or response.",
    "read": "The error message points to where reading failed."
  },
  {
    "id": "html-validator",
    "cat": "dev",
    "run": "server",
    "name": "HTML Validator",
    "inputs": [
      {
        "name": "text",
        "label": "HTML",
        "placeholder": "<!doctype html><html lang=\"en\"><head><title>Hi</title></head><body></body></html>",
        "type": "textarea"
      }
    ],
    "what": "Checks page code against the official HTML rules.",
    "when": "When a layout behaves oddly.",
    "read": "Errors matter more than warnings. Your code is sent to the W3C checker."
  },
  {
    "id": "css-validator",
    "cat": "dev",
    "run": "server",
    "name": "CSS Validator",
    "inputs": [
      {
        "name": "text",
        "label": "CSS",
        "placeholder": "body { color: #333; }",
        "type": "textarea"
      }
    ],
    "what": "Checks style code for mistakes.",
    "when": "When a style isn't applying.",
    "read": "Your code is sent to the W3C checker. Up to 6,000 characters are checked."
  },
  {
    "id": "regex",
    "cat": "dev",
    "run": "local",
    "name": "Regex Tester",
    "inputs": [
      {
        "name": "pattern",
        "label": "Pattern",
        "placeholder": "\\d+"
      },
      {
        "name": "flags",
        "label": "Flags",
        "placeholder": "g",
        "value": "g",
        "optional": true
      },
      {
        "name": "text",
        "label": "Text to search",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Tests a search pattern against sample text.",
    "when": "While writing validation or find-and-replace rules.",
    "read": "Uses JavaScript's pattern rules."
  },
  {
    "id": "base64",
    "cat": "dev",
    "run": "local",
    "name": "Base64 Encoder / Decoder",
    "inputs": [
      {
        "name": "mode",
        "label": "Action",
        "placeholder": "",
        "type": "select",
        "options": [
          "Encode",
          "Decode"
        ]
      },
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Converts text to a safe letters-and-numbers form and back.",
    "when": "When a system asks for Base64.",
    "read": "It is not encryption. Anyone can decode it."
  },
  {
    "id": "url-encode",
    "cat": "dev",
    "run": "local",
    "name": "URL Encoder / Decoder",
    "inputs": [
      {
        "name": "mode",
        "label": "Action",
        "placeholder": "",
        "type": "select",
        "options": [
          "Encode",
          "Decode"
        ]
      },
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Makes text safe to put inside a web address, and reverses it.",
    "when": "When spaces or symbols break a link.",
    "read": "Encode single values, not a whole address."
  },
  {
    "id": "jwt",
    "cat": "dev",
    "run": "local",
    "name": "JWT Decoder",
    "inputs": [
      {
        "name": "text",
        "label": "Token",
        "placeholder": "eyJhbGciOi...",
        "type": "textarea"
      }
    ],
    "what": "Shows what is inside a sign-in token.",
    "when": "While debugging logins.",
    "read": "The signature is not verified. The token stays in your browser."
  },
  {
    "id": "hash",
    "cat": "dev",
    "run": "local",
    "name": "Hash Generator",
    "inputs": [
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Creates a fixed fingerprint of some text.",
    "when": "To compare data for changes.",
    "read": "MD5 and SHA-1 are outdated for security. Never store passwords as plain hashes."
  },
  {
    "id": "cron",
    "cat": "dev",
    "run": "local",
    "name": "Cron Expression Checker",
    "inputs": [
      {
        "name": "expr",
        "label": "Cron expression",
        "placeholder": "*/15 * * * *",
        "value": "0 9 * * 1-5"
      }
    ],
    "what": "Explains a server schedule and shows when it next runs.",
    "when": "Before scheduling a job.",
    "read": "Five fields: minute, hour, day of month, month, weekday. Times use your device's clock; your server may differ."
  },
  {
    "id": "user-agent",
    "cat": "dev",
    "run": "local",
    "name": "User Agent Checker",
    "inputs": [
      {
        "name": "ua",
        "label": "User agent (blank for yours)",
        "placeholder": "",
        "optional": true
      }
    ],
    "what": "Explains the line a browser uses to describe itself.",
    "when": "When reading server logs.",
    "read": "It can be faked."
  },
  {
    "id": "uuid",
    "cat": "dev",
    "run": "local",
    "name": "UUID Generator",
    "inputs": [
      {
        "name": "count",
        "label": "How many",
        "placeholder": "5",
        "type": "number",
        "value": "5"
      }
    ],
    "what": "Creates random identifiers that are practically never repeated.",
    "when": "When a database or app needs unique IDs.",
    "read": "These are version 4 (random) UUIDs."
  },
  {
    "id": "plagiarism",
    "cat": "writing",
    "run": "local",
    "name": "Plagiarism Checker",
    "inputs": [
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Helps you search the web for copied sentences.",
    "when": "Before publishing borrowed or commissioned text.",
    "read": "It gives no score. Open the searches and look for matches yourself."
  },
  {
    "id": "ai-detector",
    "cat": "writing",
    "run": "guide",
    "name": "AI Content Detector",
    "inputs": [],
    "what": "Claims to tell whether a person or a program wrote some text.",
    "when": "Often asked for by editors and teachers.",
    "read": "No method does this reliably, and human writing is often wrongly flagged. We don't give a score. Check facts and sources instead, and ask the writer for drafts."
  },
  {
    "id": "grammar",
    "cat": "writing",
    "run": "local",
    "name": "Grammar Checker",
    "inputs": [
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Finds spelling and grammar problems.",
    "when": "Before sending or publishing.",
    "read": "Your text is sent to the LanguageTool service. Suggestions are not always right."
  },
  {
    "id": "word-count",
    "cat": "writing",
    "run": "local",
    "name": "Word Counter",
    "inputs": [
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Counts words, characters, sentences and reading time.",
    "when": "When writing to a length limit.",
    "read": "Reading time assumes about 200 words a minute."
  },
  {
    "id": "readability",
    "cat": "writing",
    "run": "local",
    "name": "Readability Checker",
    "inputs": [
      {
        "name": "text",
        "label": "Your text",
        "placeholder": "Paste it here",
        "type": "textarea"
      }
    ],
    "what": "Estimates how easy English text is to read.",
    "when": "To simplify writing.",
    "read": "A reading ease of 60 or more suits most readers. English only."
  },
  {
    "id": "sizer",
    "cat": "calc",
    "run": "local",
    "name": "Server Sizer",
    "inputs": [
      {
        "name": "kind",
        "label": "What are you running?",
        "placeholder": "",
        "type": "select",
        "options": [
          "Web app or API",
          "Static website",
          "WordPress site or shop",
          "Game server"
        ]
      },
      {
        "name": "visits",
        "label": "Visits or players a month",
        "placeholder": "10000",
        "type": "number",
        "value": "10000"
      }
    ],
    "what": "Suggests a hosting type and memory size.",
    "when": "Before buying a server.",
    "read": "A rough starting point. Measure real use and adjust."
  },
  {
    "id": "uptime",
    "cat": "calc",
    "run": "local",
    "name": "Uptime Calculator",
    "inputs": [
      {
        "name": "pct",
        "label": "Uptime percentage",
        "placeholder": "99.9",
        "type": "number",
        "value": "99.9"
      }
    ],
    "what": "Turns an uptime promise into allowed downtime.",
    "when": "When comparing hosting guarantees.",
    "read": "Higher is better. Check what the provider repays if they miss it."
  },
  {
    "id": "bandwidth",
    "cat": "calc",
    "run": "local",
    "name": "Bandwidth Calculator",
    "inputs": [
      {
        "name": "visits",
        "label": "Visits a month",
        "placeholder": "",
        "type": "number",
        "value": "20000"
      },
      {
        "name": "pages",
        "label": "Pages per visit",
        "placeholder": "",
        "type": "number",
        "value": "3"
      },
      {
        "name": "mb",
        "label": "Page size in MB",
        "placeholder": "",
        "type": "number",
        "value": "2"
      }
    ],
    "what": "Estimates monthly data transfer.",
    "when": "When choosing a plan's transfer allowance.",
    "read": "Leave headroom for busy months."
  },
  {
    "id": "subnet",
    "cat": "calc",
    "run": "local",
    "name": "Subnet Calculator",
    "inputs": [
      {
        "name": "cidr",
        "label": "Address and prefix",
        "placeholder": "192.168.1.10/24",
        "value": "192.168.1.10/24"
      }
    ],
    "what": "Works out an IPv4 network's range.",
    "when": "When planning private networks or firewall rules.",
    "read": "The number after the slash sets the network size."
  },
  {
    "id": "dnssec",
    "cat": "domain",
    "run": "server",
    "name": "DNSSEC Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether a domain's DNS answers are signed, so they can't easily be faked.",
    "when": "To see if extra DNS protection is on, or when a site fails for some people after a DNS change.",
    "read": "Not signed is common and the site still works. A broken signature is serious: many visitors can't reach the site at all."
  },
  {
    "id": "caa-check",
    "cat": "domain",
    "run": "server",
    "name": "CAA Record Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows which companies are allowed to issue SSL certificates for a domain.",
    "when": "Before changing certificate provider, or when a new certificate is refused.",
    "read": "No CAA record means any certificate company may issue one. If records exist, your provider must be in the list."
  },
  {
    "id": "ipv6-check",
    "cat": "network",
    "run": "server",
    "name": "IPv6 Support Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether a domain publishes IPv6 addresses, the newer kind of internet address.",
    "when": "After setting up a server, or to see whether your host supports IPv6.",
    "read": "This reads DNS records; it does not connect over IPv6. A site without IPv6 still works for most visitors."
  },
  {
    "id": "spf-generator",
    "cat": "email",
    "run": "local",
    "name": "SPF Record Generator",
    "inputs": [
      {
        "name": "provider",
        "label": "Who hosts your email?",
        "placeholder": "",
        "type": "select",
        "options": [
          "Google Workspace",
          "Microsoft 365",
          "Zoho Mail (India)",
          "Zoho Mail (global)",
          "My own server only",
          "This domain sends no email"
        ]
      },
      {
        "name": "include",
        "label": "Other sending services (optional)",
        "placeholder": "sendgrid.net, amazonses.com",
        "optional": true
      },
      {
        "name": "ips",
        "label": "Your server IP addresses (optional)",
        "placeholder": "203.0.113.10",
        "optional": true
      },
      {
        "name": "policy",
        "label": "Mail from anyone else",
        "placeholder": "",
        "type": "select",
        "options": [
          "Mark as suspicious (recommended)",
          "Reject"
        ]
      }
    ],
    "what": "Writes the DNS record that lists who may send email for your domain.",
    "when": "When setting up email, or if your messages land in spam.",
    "read": "Add it as one TXT record on your domain. Have only one SPF record, and list every service that sends mail for you, or its mail may be marked as spam."
  },
  {
    "id": "dmarc-generator",
    "cat": "email",
    "run": "local",
    "name": "DMARC Record Generator",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      },
      {
        "name": "policy",
        "label": "What should happen to fake mail?",
        "placeholder": "",
        "type": "select",
        "options": [
          "Only report it (start here)",
          "Send it to spam",
          "Reject it"
        ]
      },
      {
        "name": "email",
        "label": "Send reports to (optional)",
        "placeholder": "reports@example.com",
        "optional": true
      }
    ],
    "what": "Writes the DNS record that tells mail services what to do with fake mail using your name.",
    "when": "After SPF and DKIM are set up.",
    "read": "Start by only reporting. Tighten the policy after the reports show your real mail passing."
  },
  {
    "id": "password-generator",
    "cat": "security",
    "run": "local",
    "name": "Password Generator",
    "inputs": [
      {
        "name": "length",
        "label": "Length",
        "placeholder": "16",
        "type": "number",
        "value": "16"
      },
      {
        "name": "symbols",
        "label": "Include symbols",
        "placeholder": "",
        "type": "select",
        "options": [
          "Yes",
          "No"
        ]
      },
      {
        "name": "count",
        "label": "How many",
        "placeholder": "5",
        "type": "number",
        "value": "5"
      }
    ],
    "what": "Creates strong random passwords inside your browser.",
    "when": "For a new server, hosting account, database or email box.",
    "read": "Nothing is sent or saved. Use a different password for each account and keep them in a password manager."
  },
  {
    "id": "domain-lock",
    "cat": "domain",
    "run": "server",
    "name": "Domain Lock Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether your domain is locked so it can't be moved away without you.",
    "when": "After buying a domain, and once a year after that.",
    "read": "Transfer lock should be on. Switch it off only while you are moving the domain yourself."
  },
  {
    "id": "ns-health",
    "cat": "domain",
    "run": "server",
    "name": "Nameserver Health Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Asks each of your nameservers directly whether it is answering and up to date.",
    "when": "When a site works for some people and not others, or after changing DNS.",
    "read": "Every nameserver should answer. One that can't be reached from here may still work elsewhere."
  },
  {
    "id": "lookalike",
    "cat": "security",
    "run": "server",
    "name": "Lookalike Domain Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Looks for registered web addresses that are easy to mistake for yours.",
    "when": "To protect customers from fake emails and copycat sites.",
    "read": "A registered lookalike is not proof of harm. If one imitates you, report it to its registrar."
  },
  {
    "id": "spf-lookups",
    "cat": "email",
    "run": "server",
    "name": "SPF Lookup Counter",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Counts the DNS lookups your email permission record needs. More than 10 breaks it.",
    "when": "After adding another service that sends your email.",
    "read": "Keep it at 10 or fewer. Remove services you no longer use."
  },
  {
    "id": "redirect-consistency",
    "cat": "web",
    "run": "server",
    "name": "Redirect Consistency Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Tries your address with and without www and https to see whether all lead to one place.",
    "when": "After setting up SSL or moving a website.",
    "read": "All four should end at the same secure address, ideally in one step."
  },
  {
    "id": "cache-check",
    "cat": "perf",
    "run": "server",
    "name": "Caching and Compression Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Website address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Checks whether a site shrinks its files and lets browsers keep them.",
    "when": "When a site is slow, especially on phones.",
    "read": "This samples up to nine files from the page, so it is a spot check rather than a full audit."
  },
  {
    "id": "soft-404",
    "cat": "seo",
    "run": "server",
    "name": "Custom 404 Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Website address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Asks for a page that doesn't exist and checks the site admits it.",
    "when": "After redesigning or moving a website.",
    "read": "A missing page should answer 404. It can still show a friendly message."
  },
  {
    "id": "srv-lookup",
    "cat": "domain",
    "run": "server",
    "name": "SRV Record Lookup",
    "inputs": [
      {
        "name": "name",
        "label": "Service name",
        "placeholder": "_sip._tcp.example.com"
      }
    ],
    "what": "Shows which server and port handle a particular service, such as chat or phone calls.",
    "when": "When setting up chat, calling or mail apps that need an SRV record.",
    "read": "Lower priority numbers are tried first. Enter the full name including the service and protocol."
  },
  {
    "id": "soa-lookup",
    "cat": "domain",
    "run": "server",
    "name": "SOA Record Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the master settings of a domain's DNS zone.",
    "when": "When DNS changes are slow to appear.",
    "read": "The serial number goes up when the zone changes."
  },
  {
    "id": "bulk-dns",
    "cat": "domain",
    "run": "server",
    "name": "Bulk DNS Lookup",
    "inputs": [
      {
        "name": "domains",
        "label": "Domains, one per line (up to 15)",
        "placeholder": "example.com\nexample.org",
        "type": "textarea"
      },
      {
        "name": "type",
        "label": "Record type",
        "placeholder": "",
        "type": "select",
        "options": [
          "A",
          "AAAA",
          "MX",
          "NS",
          "TXT"
        ]
      }
    ],
    "what": "Looks up the same DNS record for several domains at once.",
    "when": "When you look after many domains.",
    "read": "“No record” means that domain doesn't publish this type."
  },
  {
    "id": "asn-lookup",
    "cat": "network",
    "run": "server",
    "name": "ASN Lookup",
    "inputs": [
      {
        "name": "host",
        "label": "IP, domain or AS number",
        "placeholder": "8.8.8.8 or AS15169"
      }
    ],
    "what": "Shows which network on the internet an address belongs to.",
    "when": "To find who carries a server's traffic, or to block or allow a network.",
    "read": "An AS number identifies one organisation's network."
  },
  {
    "id": "ip-block",
    "cat": "network",
    "run": "server",
    "name": "IP Block Lookup",
    "inputs": [
      {
        "name": "host",
        "label": "Domain or IP address",
        "placeholder": "8.8.8.8"
      }
    ],
    "what": "Shows the registered address range around an IP and where to report abuse.",
    "when": "When an address is attacking or spamming you.",
    "read": "Send abuse reports to the listed address, with times and logs."
  },
  {
    "id": "bimi",
    "cat": "email",
    "run": "server",
    "name": "BIMI Record Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether a domain asks mail apps to show its brand logo.",
    "when": "After DMARC is set to quarantine or reject.",
    "read": "Showing the logo is up to each mail service, and several require a paid mark certificate."
  },
  {
    "id": "mta-sts",
    "cat": "email",
    "run": "server",
    "name": "MTA-STS Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether a domain requires encrypted delivery of incoming mail.",
    "when": "When tightening email security.",
    "read": "Start in testing mode, then move to enforce once reports are clean."
  },
  {
    "id": "tls-rpt",
    "cat": "email",
    "run": "server",
    "name": "TLS-RPT Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks whether a domain asks for reports when encrypted mail delivery fails.",
    "when": "Together with MTA-STS.",
    "read": "Without it you won't hear about delivery failures caused by encryption."
  },
  {
    "id": "bulk-sender",
    "cat": "email",
    "run": "server",
    "name": "Gmail and Yahoo Sender Rules Checker",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks the DNS records large mail services expect from bulk senders.",
    "when": "Before sending newsletters or marketing mail.",
    "read": "Passing here covers only what DNS shows. Work through the listed items yourself too."
  },
  {
    "id": "dmarc-report",
    "cat": "email",
    "run": "local",
    "name": "DMARC Report Reader",
    "inputs": [
      {
        "name": "text",
        "label": "Report XML",
        "placeholder": "<?xml version=\"1.0\"?><feedback>…",
        "type": "textarea"
      }
    ],
    "what": "Turns a DMARC report file into a table you can read.",
    "when": "When mail services send you .xml reports.",
    "read": "Look for sending addresses you don't recognise, and real services that fail both DKIM and SPF."
  },
  {
    "id": "llms-txt",
    "cat": "seo",
    "run": "server",
    "name": "llms.txt Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Website address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Looks for the optional file that describes a site for AI assistants.",
    "when": "If you want to guide how AI tools read your site.",
    "read": "It is a proposal, not a standard. Not having one is normal."
  },
  {
    "id": "ai-robots",
    "cat": "seo",
    "run": "server",
    "name": "AI Crawler Access Checker",
    "inputs": [
      {
        "name": "url",
        "label": "Website address",
        "placeholder": "https://example.com"
      }
    ],
    "what": "Shows which AI crawlers your robots.txt lets in.",
    "when": "To decide whether AI companies may read your content.",
    "read": "Blocking a search crawler can also keep you out of that service's answers."
  },
  {
    "id": "email-extract",
    "cat": "dev",
    "run": "local",
    "name": "Email Address Extractor",
    "inputs": [
      {
        "name": "text",
        "label": "Text",
        "placeholder": "Paste text containing email addresses",
        "type": "textarea"
      }
    ],
    "what": "Pulls the email addresses out of a block of text.",
    "when": "To tidy a contact list you already have permission to use.",
    "read": "Duplicates are removed. Nothing is sent anywhere."
  },
  {
    "id": "loc-lookup",
    "cat": "domain",
    "run": "server",
    "name": "LOC Record Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the map position a domain has chosen to publish.",
    "when": "When checking or auditing a domain's DNS zone.",
    "read": "Most domains have none. The owner types the position in, so it may be wrong."
  },
  {
    "id": "cert-lookup",
    "cat": "domain",
    "run": "server",
    "name": "CERT Record Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows certificates or public keys stored directly in DNS.",
    "when": "For special mail or security setups that publish keys this way.",
    "read": "This is rarely used and is separate from the certificate behind a website's padlock."
  },
  {
    "id": "ipseckey-lookup",
    "cat": "domain",
    "run": "server",
    "name": "IPSECKEY Record Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows keys published for setting up encrypted network tunnels.",
    "when": "When configuring IPsec connections that find keys through DNS.",
    "read": "It lists a gateway and its public key. Few domains use it."
  },
  {
    "id": "dnskey-lookup",
    "cat": "domain",
    "run": "server",
    "name": "DNSKEY Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the public keys a domain uses to sign its DNS.",
    "when": "When setting up or repairing DNSSEC.",
    "read": "The key-signing key must match the DS record held by the parent zone."
  },
  {
    "id": "ds-lookup",
    "cat": "domain",
    "run": "server",
    "name": "DS Record Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the fingerprint of your signing key held by the parent zone.",
    "when": "Before and after changing DNS companies.",
    "read": "It is set through your registrar. Remove or update it before moving DNS."
  },
  {
    "id": "rrsig-lookup",
    "cat": "domain",
    "run": "server",
    "name": "RRSIG Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the DNSSEC signatures on a domain's records and when they expire.",
    "when": "When a signed domain suddenly stops resolving.",
    "read": "Each signature has a start and end date. They should be renewed automatically."
  },
  {
    "id": "nsec-lookup",
    "cat": "domain",
    "run": "server",
    "name": "NSEC Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the signed proof DNS uses to say that a name doesn't exist.",
    "when": "When auditing a DNSSEC-signed zone.",
    "read": "It names the next entry in the zone. Many zones use NSEC3 instead."
  },
  {
    "id": "nsec3param-lookup",
    "cat": "domain",
    "run": "server",
    "name": "NSEC3PARAM Lookup",
    "inputs": [
      {
        "name": "domain",
        "label": "Domain name",
        "placeholder": "example.com"
      }
    ],
    "what": "Shows the settings for the hidden-name form of DNSSEC's “doesn't exist” proof.",
    "when": "When auditing a DNSSEC-signed zone.",
    "read": "Current advice is no extra rounds and no salt."
  },
  {
    "id": "site-doctor",
    "cat": "web",
    "run": "server",
    "name": "Why Isn't My Site Working?",
    "inputs": [
      {
        "name": "domain",
        "label": "Your website's domain",
        "placeholder": "example.com"
      }
    ],
    "what": "Checks the address, server, certificate and page in order, and names the first thing that is broken.",
    "when": "When your site won't open and you don't know where to start.",
    "read": "Fix the first failed step, then run it again. It tests from our server, so a problem only on your own network won't show."
  },
  {
    "id": "error-explainer",
    "cat": "dev",
    "run": "local",
    "name": "Error Explainer",
    "inputs": [
      {
        "name": "text",
        "label": "Paste the error message",
        "placeholder": "Error: listen EADDRINUSE: address already in use :::3000",
        "type": "textarea"
      }
    ],
    "what": "Explains common web and server errors in plain words, with fixes.",
    "when": "When a terminal, browser or log shows an error you don't understand.",
    "read": "These are the usual causes, not a diagnosis of your code. The full log often says more."
  },
  {
    "id": "secret-scanner",
    "cat": "dev",
    "run": "local",
    "name": "Secret Leak Scanner",
    "inputs": [
      {
        "name": "text",
        "label": "Paste code or a settings file",
        "placeholder": "Paste before you commit or share it",
        "type": "textarea"
      }
    ],
    "what": "Looks for keys, tokens and passwords written in code.",
    "when": "Before pushing to GitHub or sending code to anyone.",
    "read": "It knows common formats only. Anything found that has already been shared should be replaced, not just deleted."
  },
  {
    "id": "diff-checker",
    "cat": "dev",
    "run": "local",
    "name": "Diff Checker",
    "inputs": [
      {
        "name": "before",
        "label": "First version",
        "placeholder": "Old text",
        "type": "textarea"
      },
      {
        "name": "after",
        "label": "Second version",
        "placeholder": "New text",
        "type": "textarea"
      }
    ],
    "what": "Shows which lines changed between two pieces of text.",
    "when": "When comparing settings files, or working out what broke since it last worked.",
    "read": "Lines starting with - are only in the first, lines starting with + only in the second."
  },
  {
    "id": "timestamp",
    "cat": "dev",
    "run": "local",
    "name": "Timestamp Converter",
    "inputs": [
      {
        "name": "value",
        "label": "Unix time or date (leave empty for now)",
        "placeholder": "1764806400",
        "optional": true
      }
    ],
    "what": "Converts between Unix timestamps and readable dates.",
    "when": "When logs, databases or APIs give times as long numbers.",
    "read": "Servers usually record UTC, which differs from your local time."
  },
  {
    "id": "gitignore-generator",
    "cat": "dev",
    "run": "local",
    "name": "gitignore Generator",
    "inputs": [
      {
        "name": "kind",
        "label": "Project type",
        "placeholder": "",
        "type": "select",
        "options": [
          "Node.js",
          "Next.js",
          "Python",
          "PHP / Laravel",
          "WordPress",
          "Java",
          "Go"
        ]
      },
      {
        "name": "editor",
        "label": "Editor",
        "placeholder": "",
        "type": "select",
        "options": [
          "VS Code",
          "JetBrains (IntelliJ, PyCharm…)",
          "None"
        ]
      }
    ],
    "what": "Writes the file that tells Git what not to save.",
    "when": "At the start of a project, before the first commit.",
    "read": "Check the list against your project and add anything private of your own."
  },
  ...packTools,
];

export const toolById = (id: string) => tools.find((t) => t.id === id);
