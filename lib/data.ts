// Providers, hosting types, guides and glossary. Edit content here.
// Provider facts are general and change over time. No prices or ratings are stored on purpose.
export const brand = "HostingKit";
export const updated = "2026-12-03";

export type HostType = { id: string; name: string; short: string; color: string; control: string; line: string; for: string; words: string[] };
export type Provider = { id: string; name: string; url: string; types: string[]; regions: string[]; line: string; affiliate?: boolean };
export type Guide = { id: string; title: string; summary: string; tags: string; body: string[][] };

export const types: HostType[] = [
  {
    "id": "domain",
    "name": "Domain names",
    "short": "Domains",
    "color": "#fab775",
    "control": "Just the address",
    "line": "Your web address, such as yourname.com.",
    "for": "Anyone putting something online",
    "words": [
      "domain",
      "domains",
      "dns",
      "registrar",
      "tld",
      ".com",
      ".in"
    ]
  },
  {
    "id": "static",
    "name": "Static & front-end hosting",
    "short": "Static sites",
    "color": "#8be4b6",
    "control": "Push code, done",
    "line": "Serves ready-made HTML, CSS and JavaScript from many locations.",
    "for": "Portfolios, docs, landing pages, front-end apps",
    "words": [
      "static",
      "jamstack",
      "frontend",
      "front-end",
      "portfolio",
      "landing",
      "react",
      "nextjs"
    ]
  },
  {
    "id": "shared",
    "name": "Shared hosting",
    "short": "Shared",
    "color": "#fadd7c",
    "control": "Control panel",
    "line": "Many websites share one server. The host looks after it.",
    "for": "First websites, small business pages, blogs",
    "words": [
      "shared",
      "cpanel",
      "website",
      "beginner",
      "blog",
      "small business"
    ]
  },
  {
    "id": "wordpress",
    "name": "Managed WordPress",
    "short": "WordPress",
    "color": "#8196f5",
    "control": "WordPress admin",
    "line": "WordPress with updates, caching and backups handled for you.",
    "for": "Content sites and WooCommerce stores",
    "words": [
      "wordpress",
      "wp",
      "woocommerce",
      "managed wordpress",
      "store",
      "ecommerce"
    ]
  },
  {
    "id": "platform",
    "name": "App platforms",
    "short": "App platforms",
    "color": "#c9bcf5",
    "control": "Your code only",
    "line": "Give it your app and it builds, runs and scales it.",
    "for": "Web apps and APIs without server administration",
    "words": [
      "paas",
      "app",
      "platform",
      "node",
      "python",
      "api",
      "docker",
      "deploy"
    ]
  },
  {
    "id": "vps",
    "name": "VPS (virtual private server)",
    "short": "VPS",
    "color": "#7cdbe4",
    "control": "Root access",
    "line": "Your own virtual machine with reserved resources.",
    "for": "Custom stacks, game servers, side projects",
    "words": [
      "vps",
      "virtual server",
      "root",
      "linux server",
      "droplet",
      "minecraft",
      "game server",
      "vds"
    ]
  },
  {
    "id": "cloud",
    "name": "Cloud infrastructure",
    "short": "Cloud",
    "color": "#e788f5",
    "control": "Whole networks",
    "line": "Servers, storage and databases rented by the hour or second.",
    "for": "Products that need to grow or span regions",
    "words": [
      "cloud",
      "aws",
      "azure",
      "gcp",
      "iaas",
      "kubernetes",
      "scaling",
      "storage"
    ]
  },
  {
    "id": "dedicated",
    "name": "Dedicated servers",
    "short": "Dedicated",
    "color": "#fa9387",
    "control": "Whole machine",
    "line": "A physical server that only you use.",
    "for": "Heavy, steady workloads and large databases",
    "words": [
      "dedicated",
      "bare metal",
      "physical server"
    ]
  },
  {
    "id": "colocation",
    "name": "Colocation",
    "short": "Colocation",
    "color": "#dcb996",
    "control": "Your own hardware",
    "line": "You own the hardware; a data centre provides space, power and network.",
    "for": "Companies with their own servers",
    "words": [
      "colocation",
      "colo",
      "rack space",
      "data centre",
      "data center"
    ]
  }
];

export const regions: Record<string, string> = {
  "in": "India",
  "apac": "Asia-Pacific",
  "eu": "Europe",
  "na": "North America"
};

export const providers: Provider[] = [
  {
    "id": "hostinger",
    "name": "Hostinger",
    "url": "https://www.hostinger.com/in?REFERRALCODE=PJFCHAHATM4D",
    "affiliate": true,
    "types": [
      "shared",
      "wordpress",
      "vps",
      "domain"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Beginner-friendly shared, WordPress and VPS plans with its own control panel."
  },
  {
    "id": "bluehost",
    "name": "Bluehost",
    "url": "https://www.bluehost.com",
    "types": [
      "shared",
      "wordpress",
      "vps",
      "dedicated",
      "domain"
    ],
    "regions": [
      "na"
    ],
    "line": "Long-running shared and WordPress host aimed at first websites."
  },
  {
    "id": "siteground",
    "name": "SiteGround",
    "url": "https://www.siteground.com",
    "types": [
      "shared",
      "wordpress",
      "domain"
    ],
    "regions": [
      "apac",
      "eu",
      "na"
    ],
    "line": "Shared and managed WordPress hosting with built-in caching and backups."
  },
  {
    "id": "dreamhost",
    "name": "DreamHost",
    "url": "https://www.dreamhost.com",
    "types": [
      "shared",
      "wordpress",
      "vps",
      "cloud",
      "domain"
    ],
    "regions": [
      "na"
    ],
    "line": "Independent US host covering shared, WordPress and VPS."
  },
  {
    "id": "hostgator",
    "name": "HostGator",
    "url": "https://www.hostgator.com",
    "types": [
      "shared",
      "wordpress",
      "vps",
      "dedicated",
      "domain"
    ],
    "regions": [
      "na"
    ],
    "line": "Broad range from shared plans up to dedicated servers."
  },
  {
    "id": "kinsta",
    "name": "Kinsta",
    "url": "https://kinsta.com",
    "types": [
      "wordpress",
      "platform",
      "static"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Managed WordPress, application and static hosting."
  },
  {
    "id": "wpengine",
    "name": "WP Engine",
    "url": "https://wpengine.com",
    "types": [
      "wordpress"
    ],
    "regions": [
      "apac",
      "eu",
      "na"
    ],
    "line": "Managed WordPress for businesses and agencies."
  },
  {
    "id": "digitalocean",
    "name": "DigitalOcean",
    "url": "https://www.digitalocean.com",
    "types": [
      "vps",
      "cloud",
      "platform",
      "static"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Developer-focused virtual machines (Droplets), managed databases and an app platform."
  },
  {
    "id": "linode",
    "name": "Akamai Cloud (Linode)",
    "url": "https://www.linode.com",
    "types": [
      "vps",
      "cloud",
      "dedicated"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Virtual and dedicated-CPU instances, now part of Akamai."
  },
  {
    "id": "vultr",
    "name": "Vultr",
    "url": "https://www.vultr.com",
    "types": [
      "vps",
      "cloud",
      "dedicated"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Cloud compute and bare metal across a wide spread of locations."
  },
  {
    "id": "hetzner",
    "name": "Hetzner",
    "url": "https://www.hetzner.com",
    "types": [
      "vps",
      "cloud",
      "dedicated",
      "colocation",
      "shared",
      "domain"
    ],
    "regions": [
      "apac",
      "eu",
      "na"
    ],
    "line": "German provider of cloud servers, dedicated servers and colocation."
  },
  {
    "id": "ovhcloud",
    "name": "OVHcloud",
    "url": "https://www.ovhcloud.com",
    "types": [
      "shared",
      "vps",
      "cloud",
      "dedicated",
      "domain"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "European provider spanning web hosting to bare metal."
  },
  {
    "id": "contabo",
    "name": "Contabo",
    "url": "https://contabo.com",
    "types": [
      "vps",
      "dedicated"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "VPS and dedicated servers with generous resource allocations."
  },
  {
    "id": "e2e",
    "name": "E2E Networks",
    "url": "https://www.e2enetworks.com",
    "types": [
      "cloud",
      "vps"
    ],
    "regions": [
      "in"
    ],
    "line": "Indian cloud provider offering compute and GPU instances."
  },
  {
    "id": "aws",
    "name": "Amazon Web Services",
    "url": "https://aws.amazon.com",
    "types": [
      "cloud",
      "vps",
      "platform",
      "static",
      "domain",
      "dedicated"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "The largest cloud catalogue. Lightsail is its simpler VPS option."
  },
  {
    "id": "gcp",
    "name": "Google Cloud",
    "url": "https://cloud.google.com",
    "types": [
      "cloud",
      "vps",
      "platform",
      "static"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Compute, containers, data services and serverless platforms."
  },
  {
    "id": "azure",
    "name": "Microsoft Azure",
    "url": "https://azure.microsoft.com",
    "types": [
      "cloud",
      "vps",
      "platform",
      "static",
      "dedicated"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Microsoft's cloud, common where Windows and Microsoft 365 are used."
  },
  {
    "id": "equinix",
    "name": "Equinix",
    "url": "https://www.equinix.com",
    "types": [
      "colocation"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Large global operator of colocation data centres."
  },
  {
    "id": "cloudflare",
    "name": "Cloudflare",
    "url": "https://www.cloudflare.com",
    "types": [
      "domain",
      "static",
      "platform"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "DNS, CDN, domain registration, Pages and Workers on a global network."
  },
  {
    "id": "vercel",
    "name": "Vercel",
    "url": "https://vercel.com",
    "types": [
      "static",
      "platform",
      "domain"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Front-end deployment from Git, closely tied to Next.js."
  },
  {
    "id": "netlify",
    "name": "Netlify",
    "url": "https://www.netlify.com",
    "types": [
      "static",
      "platform",
      "domain"
    ],
    "regions": [
      "apac",
      "eu",
      "na"
    ],
    "line": "Git-based static hosting with serverless functions."
  },
  {
    "id": "github-pages",
    "name": "GitHub Pages",
    "url": "https://pages.github.com",
    "types": [
      "static"
    ],
    "regions": [
      "apac",
      "eu",
      "na"
    ],
    "line": "Free static hosting straight from a repository."
  },
  {
    "id": "render",
    "name": "Render",
    "url": "https://render.com",
    "types": [
      "platform",
      "static"
    ],
    "regions": [
      "apac",
      "eu",
      "na"
    ],
    "line": "Web services, workers, databases and static sites from Git."
  },
  {
    "id": "namecheap",
    "name": "Namecheap",
    "url": "https://www.namecheap.com",
    "types": [
      "domain",
      "shared",
      "wordpress",
      "vps",
      "dedicated"
    ],
    "regions": [
      "eu",
      "na"
    ],
    "line": "Domain registrar that also sells hosting."
  },
  {
    "id": "godaddy",
    "name": "GoDaddy",
    "url": "https://www.godaddy.com",
    "types": [
      "domain",
      "shared",
      "wordpress",
      "vps"
    ],
    "regions": [
      "in",
      "apac",
      "eu",
      "na"
    ],
    "line": "Large registrar with hosting and website builder products."
  },
  {
    "id": "porkbun",
    "name": "Porkbun",
    "url": "https://porkbun.com",
    "types": [
      "domain"
    ],
    "regions": [
      "na"
    ],
    "line": "Registrar known for straightforward domain management."
  }
];

export const guides: Guide[] = [
  {
    "id": "start-here",
    "title": "New to all this? Start here",
    "summary": "Websites, domains, hosting and DNS explained without jargon.",
    "tags": "beginner basics new what is website hosting domain server non technical",
    "body": [
      [
        "A website is a set of files",
        "Pages, pictures and styles are files. To let others see them, they must sit on a computer that is always on and connected to the internet."
      ],
      [
        "That computer is a server",
        "Renting space on one is called hosting. You can rent a small slice, a whole machine, or let a service run everything for you."
      ],
      [
        "A domain is the address",
        "A domain such as yourname.com is what people type. You rent it yearly from a company called a registrar."
      ],
      [
        "DNS connects the two",
        "DNS is the internet's address book. It tells browsers which server your domain points to."
      ],
      [
        "The padlock",
        "HTTPS means the connection is encrypted. It needs a certificate, which most hosts give for free. It does not mean a site is honest."
      ],
      [
        "What to do first",
        "Pick a domain, choose a simple host, switch on HTTPS and keep backups. You can move to something bigger later."
      ]
    ]
  },
  {
    "id": "hosting-types",
    "title": "Which kind of hosting do you need?",
    "summary": "Shared, VPS, cloud and the rest, compared in plain words.",
    "tags": "types shared vps cloud dedicated choose beginner",
    "body": [
      [
        "Start with what you're running",
        "A site made of fixed pages needs only static hosting, which is often free. A blog or shop on WordPress fits shared or managed WordPress hosting. Custom software that must keep running needs an app platform, a VPS or cloud servers."
      ],
      [
        "Decide who looks after the server",
        "With shared, managed WordPress and app platforms, the provider patches and secures the machine. With a VPS, cloud or dedicated server that is your job unless you pay for management."
      ],
      [
        "Move up only when you need to",
        "Slow pages are often caused by large images or missing caching, not a small server. Measure first, then upgrade."
      ]
    ]
  },
  {
    "id": "put-a-website-online",
    "title": "Put a website online",
    "summary": "The five steps from an idea to a live address.",
    "tags": "website launch start domain ssl publish deploy beginner",
    "body": [
      [
        "1. Register a domain",
        "Pick a short name that is easy to say aloud. Check the renewal price, not only the first-year price, and turn on domain privacy if it is offered."
      ],
      [
        "2. Choose hosting",
        "Match the hosting type to what you're building. You can keep the domain and hosting at different companies."
      ],
      [
        "3. Point the domain at the host",
        "Either change the nameservers to your host's, or add the A or CNAME records your host gives you. Changes can take a few hours to be seen everywhere."
      ],
      [
        "4. Turn on HTTPS",
        "Most hosts issue a free certificate. Redirect all HTTP traffic to HTTPS."
      ],
      [
        "5. Set up backups and monitoring",
        "Keep a copy outside your hosting account and use an uptime monitor so you hear about outages first."
      ]
    ]
  },
  {
    "id": "choose-a-vps",
    "title": "Size and choose a VPS",
    "summary": "How much CPU, RAM and disk to buy, and what to check.",
    "tags": "vps ram cpu size server linux nvme",
    "body": [
      [
        "Memory comes first",
        "Running out of RAM crashes services. 1 GB suits a small site or bot, 2 to 4 GB a typical web app with a database, and 8 GB or more busier apps and many game servers."
      ],
      [
        "Shared or dedicated vCPU",
        "Shared vCPUs are cheaper and fine for bursty traffic. Choose dedicated vCPUs when load is constant."
      ],
      [
        "Location",
        "Put the server close to your users. For visitors in India, a Mumbai, Delhi, Chennai or Bangalore region cuts delay noticeably."
      ],
      [
        "Read the small print",
        "Check the transfer allowance, what happens beyond it, whether backups cost extra and how refunds work."
      ]
    ]
  },
  {
    "id": "domains-and-dns",
    "title": "Domains and DNS records",
    "summary": "What A, CNAME, MX and TXT records do.",
    "tags": "domain dns nameserver record a aaaa cname mx txt ttl",
    "body": [
      [
        "How a name becomes a server",
        "Your browser asks DNS for the address behind a name. The domain's nameservers answer with the records you've set."
      ],
      [
        "Common records",
        "A points a name to an IPv4 address and AAAA to IPv6. CNAME points one name to another name. MX says where email goes. TXT holds verification and email security entries such as SPF."
      ],
      [
        "TTL",
        "Time to live is how long others may cache a record. Lower it a day before a planned move."
      ]
    ]
  },
  {
    "id": "ssl-https",
    "title": "SSL certificates and HTTPS",
    "summary": "Why the padlock matters and how to get it free.",
    "tags": "ssl tls https certificate lets encrypt security padlock",
    "body": [
      [
        "What it does",
        "HTTPS encrypts traffic between visitor and server and confirms the certificate matches the domain."
      ],
      [
        "Getting one",
        "Let's Encrypt issues free certificates, and most hosts install and renew them automatically. On your own server, Certbot or the Caddy web server can do it."
      ],
      [
        "After installing",
        "Redirect HTTP to HTTPS and fix any images or scripts still loaded over HTTP."
      ]
    ]
  },
  {
    "id": "secure-linux-server",
    "title": "Secure a new Linux server",
    "summary": "The first jobs after buying a VPS or dedicated server.",
    "tags": "security linux ssh firewall server hardening root",
    "body": [
      [
        "Update",
        "Install pending updates and turn on automatic security updates."
      ],
      [
        "Lock down SSH",
        "Create a normal user with sudo, sign in with SSH keys, then disable password and root login. Keep your current session open while you test a new one."
      ],
      [
        "Firewall",
        "Allow only the ports you use, usually SSH, 80 and 443."
      ],
      [
        "Back up and watch",
        "Schedule off-server backups, test a restore and monitor disk space."
      ]
    ]
  },
  {
    "id": "backups",
    "title": "Backups that actually restore",
    "summary": "The 3-2-1 rule for websites and servers.",
    "tags": "backup restore snapshot data loss",
    "body": [
      [
        "3-2-1",
        "Keep three copies of your data, on two kinds of storage, with one somewhere else."
      ],
      [
        "Snapshots are not enough",
        "A snapshot stored in the same account can be lost with the account. Copy databases and files elsewhere too."
      ],
      [
        "Test",
        "A backup you've never restored is a guess. Try a restore every few months."
      ]
    ]
  },
  {
    "id": "uptime",
    "title": "What an uptime guarantee means",
    "summary": "Reading SLAs and the downtime they permit.",
    "tags": "uptime sla downtime availability monitoring",
    "body": [
      [
        "Small numbers, big differences",
        "99% uptime allows over three days of downtime a year. 99.9% allows under nine hours."
      ],
      [
        "What you get back",
        "Most agreements repay a service credit, not your lost sales, and you usually have to claim it."
      ],
      [
        "Exclusions",
        "Planned maintenance and faults in your own software are normally not counted."
      ]
    ]
  }
];

export const glossary: string[][] = [
  [
    "Bandwidth",
    "The amount of data your site transfers, usually counted per month."
  ],
  [
    "CDN",
    "Content delivery network: servers around the world that keep copies of your files close to visitors."
  ],
  [
    "cPanel",
    "A popular web control panel for managing hosting accounts."
  ],
  [
    "DDoS",
    "An attack that floods a service with traffic so real visitors can't reach it."
  ],
  [
    "DNS",
    "The system that turns domain names into IP addresses."
  ],
  [
    "IP address",
    "The number that identifies a device on a network."
  ],
  [
    "KVM",
    "A virtualisation technology that gives a VPS its own kernel."
  ],
  [
    "Latency",
    "The delay before data starts arriving, mostly set by distance."
  ],
  [
    "Load balancer",
    "Spreads incoming requests across several servers."
  ],
  [
    "NVMe",
    "A fast kind of solid-state storage."
  ],
  [
    "Root access",
    "Full administrator control of a server."
  ],
  [
    "SLA",
    "Service level agreement: the provider's written promise, including uptime."
  ],
  [
    "SSH",
    "An encrypted way to log in to a server's command line."
  ],
  [
    "SSL / TLS",
    "The encryption behind HTTPS."
  ],
  [
    "TTL",
    "How long a DNS record may be cached."
  ],
  [
    "vCPU",
    "A virtual processor core allotted to a virtual machine."
  ]
];
