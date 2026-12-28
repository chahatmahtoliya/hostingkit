import type { Guide } from "../types";
const guide: Guide = {
  id: "free-hosting",
  topic: "start",
  title: "Free website hosting that is actually free",
  seoTitle: "Free Website Hosting: What Is Really Free and Limits",
  description: "Cloudflare, GitHub Pages, Netlify and Vercel host websites free. See the real limits, who may use them for business, and how to add your own domain.",
  question: "Where can I host a website for free?",
  answer: "**For a plain website, use Cloudflare. Requests for static files are free and unlimited, and it works with your own domain.** GitHub Pages is good for portfolios and projects, but not for a business. Vercel's free plan is for non-commercial use only. WordPress is different, it needs PHP and a database, and free hosts for that are weak.",
  tags: "free website hosting free web hosting free hosting free hosting sites free domain and hosting free wordpress hosting host a website for free github pages cloudflare netlify vercel 000webhost",
  updated: "2026-12-24",
  sections: [
    { h: "Free hosts compared", body: [
      { table: { head: ["Host", "Free limit", "Business allowed?", "Good for"], rows: [
        ["Cloudflare", "Static files unlimited. Server code 100,000 requests a day", "Its limits pages don't forbid it", "Nearly any static site"],
        ["GitHub Pages", "Site 1 GB, 100 GB bandwidth a month (soft)", "No online shop or business", "Portfolio, docs"],
        ["Vercel Hobby", "100 GB data transfer a month", "No, personal use only", "Next.js side projects"],
        ["Netlify Free", "Works on monthly credits", "Check the terms", "Static site with forms"],
        ["Hostinger Free", "1 site, 1 GB, 12 months", "Made for developers", "Testing PHP or Node"],
      ], caption: "From each company's own pages, December 2026." } },
      "GitHub is clear about it: Pages is not allowed as free hosting to run your online business or an e-commerce site. Vercel's terms say the free plan is for personal or non-commercial use. So your cousin's shop page should not be there, even if it works today.",
    ] },
    { h: "What free hosting can't do", body: [
      { list: [
        "**Run WordPress.** Static hosts don't have PHP or MySQL.",
        "**Give you a domain.** ([Domain and hosting are two things](/guides/start-here).) You get `something.pages.dev` or `yourname.github.io`. Own name costs, a .in is ₹549 for first year at Hostinger India.",
        "**Give you email.** That's separate always.",
        "**Pick up the phone.** Support is documents and forums.",
      ] },
      "Hostinger's free plan is not shown to every account, and the site goes to sleep after 7 days without visitors. You also can't connect an outside domain to it. Treat it as a test bench, not a home.",
    ] },
    { h: "Put a site on Cloudflare free, 15 minutes", body: [
      { steps: [
        "Keep your site in one folder with `index.html` in it.",
        "Push the folder to a GitHub repository.",
        "Make a Cloudflare account. Open Workers and Pages, choose Create, connect GitHub and pick the repository.",
        "Plain HTML? Leave build command empty. Using Vite or Astro? Command is `npm run build` and folder is usually `dist`.",
        "Deploy. You get an address with https already on.",
        "Add your own domain under Custom domains.",
      ] },
      "From now every push to GitHub updates the site. No FTP, no uploading by hand. The other two names people compare it with are in [Vercel vs Netlify vs Cloudflare](/guides/vercel-vs-netlify-vs-cloudflare).",
    ] },
    { h: "Use your own domain with GitHub Pages", body: [
      "In the repository open Settings, Pages, type your domain and save. Then add these at your DNS provider:",
      { code: "A      @     185.199.108.153\nA      @     185.199.109.153\nA      @     185.199.110.153\nA      @     185.199.111.153\nCNAME  www   yourname.github.io", label: "DNS records" },
      "Tick Enforce HTTPS after it goes green. If the name doesn't open, see [connecting a domain](/guides/connect-domain-to-hosting).",
    ] },
    { h: "\"Free domain and hosting\" offers", body: [
      "These are in two kinds. First, a paid hosting plan that includes the domain for a year. Fine, but it's not free, you're paying for hosting. Second, a no-name site giving free PHP hosting and a strange domain ending. There your site can vanish, or carry their adverts, and you have nobody to ask.",
      "If you need free WordPress for learning, run it on your own laptop. It's faster also. For a real site the cheapest proper plan is a better deal, just read the [renewal price](/guides/hosting-renewal-prices) first.",
    ] },
    { h: "When it's time to pay", body: [
      "Move when you want WordPress, when customers depend on the site, or when you need someone to answer at 2 at night. Not before. If your present site feels [slow](/guides/slow-website), money isn't always the cure. A free static site can be quicker than a paid shared plan, that's no joke, because there's nothing to calculate on each visit.",
    ] },
  ],
  faq: [
    ["Is free hosting safe?", "From the big names above, yes. From unknown ones, don't put passwords or customer data."],
    ["Can I run a backend for free?", "Some, with sleeping and limits. That's its own topic: [free backend hosting](/guides/free-backend-hosting)."],
    ["Will Google rank a site on free hosting?", "Yes. Google doesn't look at your hosting bill. But use your own domain, else you'll start from zero when you shift."],
  ],
  tools: ["domain-availability", "website-down", "dns-lookup", "page-speed"],
  related: ["put-a-website-online", "free-backend-hosting", "vercel-vs-netlify-vs-cloudflare", "connect-domain-to-hosting", "start-here"],
  hosts: ["cloudflare", "github-pages", "vercel", "netlify", "hostinger"],
  sources: [
    { label: "Cloudflare: static assets billing and limits", url: "https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/" },
    { label: "Cloudflare: Workers limits", url: "https://developers.cloudflare.com/workers/platform/limits/" },
    { label: "GitHub Pages: limits", url: "https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits" },
    { label: "GitHub Pages: custom domains", url: "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site" },
    { label: "Vercel: terms of service", url: "https://vercel.com/legal/terms" },
    { label: "Vercel: Hobby plan", url: "https://vercel.com/docs/plans/hobby" },
    { label: "Netlify: pricing", url: "https://www.netlify.com/pricing/" },
    { label: "Hostinger: Free plan limits", url: "https://www.hostinger.com/support/hostinger-free-plan-limits/" },
    { label: "Hostinger India: domain prices", url: "https://www.hostinger.com/in/domain-name-search" },
  ],
};
export default guide;
