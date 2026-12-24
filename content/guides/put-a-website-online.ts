import type { Guide } from "../types";
const guide: Guide = {
  id: "put-a-website-online",
  topic: "start",
  title: "How to host a website: from files to live in one evening",
  seoTitle: "How to Host a Website: Simple Steps, Free or Paid",
  description: "Host a website three ways: free static hosting, WordPress on shared hosting, or an app platform. Clear steps, time needed and a check before sharing.",
  question: "How do I host a website with my own domain?",
  answer: "**Put your files on a host, point your domain at it, and turn on SSL.** If you have HTML files, a free static host does this in 15 minutes. If you want to edit pages without code, buy shared hosting and install WordPress with one click. If you made an app with Node or Python, use an app platform connected to GitHub.",
  tags: "how to host a website host a website how to make a website website kaise banaye publish website host website with domain name upload website to hosting google github vercel",
  updated: "2026-12-24",
  sections: [
    { h: "Which path is yours", body: [
      { table: { head: ["You have", "Path", "Time", "Hosting cost"], rows: [
        ["HTML, CSS files, or an AI tool's export", "A: static host", "15 minutes", "Free"],
        ["Only an idea, no code", "B: WordPress", "An evening, or two", "Paid"],
        ["Node, Python, Next.js project", "C: app platform", "30 minutes to 2 hours", "Free to start"],
      ] } },
      "New to words like domain and DNS? Read [what web hosting is](/guides/start-here) first, five minutes. Wrong path is where beginners lose a week. A React project doesn't go inside WordPress, and WordPress doesn't run on GitHub Pages.",
    ] },
    { h: "Path A: you have HTML files", body: [
      { steps: [
        "Main page must be named `index.html`, small letters.",
        "Put everything in one folder and open it in the browser. Images showing? Good.",
        "Follow the Cloudflare steps in [free hosting](/guides/free-hosting), or GitHub Pages.",
        "Add your domain there.",
      ] },
      "Works on your laptop, images broken online? It's capital letters. Windows thinks `Photo.JPG` and `photo.jpg` are same, Linux doesn't.",
    ] },
    { h: "Path B: WordPress on shared hosting", body: [
      { steps: [
        "Buy the smallest plan that fits, most sites don't need special [WordPress hosting](/guides/wordpress-hosting). Check [renewal price](/guides/hosting-renewal-prices) before paying.",
        "In the panel open the WordPress installer. Choose your domain, make a long password, and don't use `admin` as username.",
        "[Connect the domain](/guides/connect-domain-to-hosting) if it was bought elsewhere.",
        "Switch on SSL. In WordPress Settings, General both addresses should begin with https.",
        "Pick a light theme. Delete the sample post and page.",
        "Settings, Permalinks, choose Post name. Do it now, changing later breaks links.",
        "Settings, Reading: make sure **Discourage search engines** is not ticked. So many sites are invisible because of this one box.",
      ] },
      "Now write three pages before you touch design: what you do, price or how it works, contact. Design with no words is where projects go to die.",
    ] },
    { h: "Path C: you made an app", body: [
      { steps: [
        "Push the code to GitHub. Check that `.env` is **not** in it.",
        "Connect the repository to a platform. Compare free ones in [free backend hosting](/guides/free-backend-hosting).",
        "Type your environment variables in their dashboard.",
        "App must listen on the port they give, by `process.env.PORT`. Hard-coded 3000 is the most usual reason for a failed first deploy.",
        "Add the domain, and they do the SSL.",
      ] },
      "Next.js has some special points, see [deploy Next.js](/guides/deploy-nextjs).",
    ] },
    { h: "Check before you share the link", body: [
      { tool: "site-doctor", why: "Looks at DNS, SSL, redirects and headers together. Fix the red ones, the yellow can wait." },
      { list: [
        "Open it on a phone with mobile data, not your Wi-Fi.",
        "Type the address with www and without. Both should reach the same place.",
        "Fill your own contact form. Did the mail come? In inbox, or [in spam](/guides/email-going-to-spam)?",
        "Send the link to yourself on WhatsApp and see the preview.",
        "Take one backup, now, while everything is good.",
      ] },
    ] },
    { h: "Get found on Google", body: [
      "Add the site in Google Search Console, verify it by a DNS record, and submit `sitemap.xml`. WordPress makes one by itself at `/wp-sitemap.xml`. Then wait. New sites can take days or weeks to appear, no paid \"submit to 500 search engines\" will change that.",
    ] },
  ],
  faq: [
    ["Can I host a website from my own computer?", "You can, but it must stay on always and home internet addresses change. Good for learning, bad for customers."],
    ["Can I host a website on Google Drive?", "Not any more. Google Sites is their simple free option, with their builder only."],
    ["How much does it cost for the first year?", "From only a domain to few thousand rupees. The worked budget is in [website cost in India](/guides/website-cost-india)."],
  ],
  tools: ["site-doctor", "domain-availability", "ssl-check", "open-graph", "sitemap"],
  related: ["start-here", "free-hosting", "connect-domain-to-hosting", "website-cost-india", "deploy-nextjs"],
  hosts: ["cloudflare", "github-pages", "hostinger"],
  sources: [
    { label: "GitHub: what is GitHub Pages", url: "https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages" },
    { label: "Cloudflare: static assets billing", url: "https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/" },
    { label: "WordPress: requirements", url: "https://wordpress.org/about/requirements/" },
    { label: "Render: free instances", url: "https://render.com/docs/free" },
  ],
};
export default guide;
