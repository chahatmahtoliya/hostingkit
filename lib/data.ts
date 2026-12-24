// Providers, hosting types and glossary. Guides and host profiles, with prices and sources, are in content/.
export const brand = "HostingKit";
export const updated = "2026-12-03";

export type HostType = { id: string; name: string; short: string; color: string; control: string; line: string; for: string; words: string[] };
export type Provider = { id: string; name: string; url: string; types: string[]; regions: string[]; line: string; affiliate?: boolean };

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
