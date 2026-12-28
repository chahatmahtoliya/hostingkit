import type { Guide } from "../types";
const guide: Guide = {
  id: "vercel-vs-netlify-vs-cloudflare",
  topic: "compare",
  title: "Vercel vs Netlify vs Cloudflare: which free plan to use",
  seoTitle: "Vercel vs Netlify vs Cloudflare: Pricing, Free Limits",
  description: "Vercel is easiest for Next.js but its free plan bans business use. Cloudflare has free static traffic, Netlify runs on credits. A clear pick for each.",
  question: "Is Vercel, Netlify or Cloudflare better?",
  answer: "**Next.js and it's a personal project: Vercel. A business site on a free plan, or lots of traffic: Cloudflare. A static site where you want forms and simple tools: Netlify.** The big difference is rules, not speed. Vercel's free plan is for non-commercial use only, and Cloudflare doesn't charge for static file requests at all.",
  tags: "vercel vs netlify cloudflare pages vs vercel vercel pricing netlify pricing free tier limits vercel hobby commercial use netlify credits vercel alternative",
  updated: "2026-12-24",
  sections: [
    { h: "The differences that cost money", body: [
      { table: { head: ["", "Vercel", "Netlify", "Cloudflare"], rows: [
        ["Free plan for business", "No", "Check its terms", "Not forbidden in its limits pages"],
        ["Free traffic", "100 GB a month", "Paid from monthly credits, 20 credits per GB", "Static requests unlimited"],
        ["Free server code", "Included, with caps", "Uses credits", "100,000 requests a day"],
        ["First paid plan", "$20 a month", "$9 a month", "Pay as you go for Workers"],
        ["When you cross free limit", "Feature stops, or site paused", "Runs on credits, then top up", "Errors till next day"],
        ["Next.js", "Best support, they make it", "Works", "Through an adapter"],
      ], caption: "Pricing and docs pages, December 2026." } },
    ] },
    { h: "Vercel: smooth, until the rules or the bill", body: [
      "You connect GitHub and a Next.js site is live before the tea is ready. Preview link for each branch is really useful with clients.",
      "But read the terms: Hobby is for personal or non-commercial use. Freelancer putting a client's site on Hobby is breaking them. Pro is $20 a month with $20 usage credit inside, and extra usage is billed after that, so set a spending limit on day one.",
      "Cross a limit on Hobby and mostly you wait until 30 days are over. No small top-up.",
    ] },
    { h: "Netlify: everything is credits now", body: [
      "Netlify counts in credits. A production deploy is 15 credits and bandwidth is 20 credits per GB. So deploying 20 times in a day of small text changes costs 300, more than serving 10 GB.",
      "Tip from that arithmetic: use preview deploys or batch the changes, and push to production once.",
      "Good for: forms, simple redirects, people who like a clean dashboard.",
    ] },
    { h: "Cloudflare: cheapest at scale, asks more from you", body: [
      "Static requests are free and unlimited, and that's written in its docs. Server code on the free plan is 100,000 requests a day with 10 ms CPU each. Database calls don't count as CPU, waiting is free.",
      "The price is effort. It isn't a full Node server, so some npm packages don't work. Next.js runs through the OpenNext adapter, which supports Next.js 16 and the latest 15.",
      "Pages or Workers? Cloudflare is pushing new projects to Workers with static assets. If you're starting today, begin there.",
    ] },
    { h: "So which one", body: [
      { list: [
        "**Student portfolio in Next.js:** Vercel.",
        "**Client's five page business site:** Cloudflare.",
        "**Blog that may go viral:** Cloudflare, traffic won't surprise you.",
        "**Startup with a Next.js app and little time:** Vercel Pro, with a spend limit.",
        "**Static site with a contact form, no code:** Netlify.",
        "**WordPress:** none of these. See [shared vs VPS](/guides/shared-vs-vps).",
      ] },
      "Don't think too much, though. Moving a static site between them takes under an hour, since your code is in GitHub anyway. Keep your DNS with a separate company and it's even easier. Want WordPress instead? None of these three is for that, so see [hosting for each situation](/guides/best-web-hosting). Similar companies are under [static hosting providers](/providers/static).",
    ] },
    { h: "Before you move", body: [
      "Check three things: environment variables copied, redirects rewritten in the new format, and image optimisation, because that part works differently on each. Then change DNS like in [connecting a domain](/guides/connect-domain-to-hosting).",
      { tool: "response-time", why: "Run it on the old and the new address before you switch. Numbers are better than feelings." },
    ] },
  ],
  faq: [
    ["Is Vercel free forever?", "Hobby has no end date, but it's at Vercel's discretion as per its terms, and only for non-commercial projects."],
    ["Can I run a backend on these?", "Functions yes, a server that always runs no. For that see [free backend hosting](/guides/free-backend-hosting)."],
    ["Which one is fastest in India?", "All three have a wide network. Static pages will feel same. For server code, choose a region near your database, that makes the bigger difference."],
  ],
  tools: ["response-time", "cdn-check", "redirects", "bandwidth"],
  related: ["deploy-nextjs", "free-hosting", "free-backend-hosting", "connect-domain-to-hosting"],
  hosts: ["vercel", "netlify", "cloudflare"],
  sources: [
    { label: "Vercel: terms of service", url: "https://vercel.com/legal/terms" },
    { label: "Vercel: Hobby plan", url: "https://vercel.com/docs/plans/hobby" },
    { label: "Vercel: pricing", url: "https://vercel.com/pricing" },
    { label: "Netlify: pricing", url: "https://www.netlify.com/pricing/" },
    { label: "Cloudflare: static assets billing", url: "https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/" },
    { label: "Cloudflare Workers: limits", url: "https://developers.cloudflare.com/workers/platform/limits/" },
    { label: "OpenNext: Cloudflare adapter", url: "https://opennext.js.org/cloudflare" },
  ],
};
export default guide;
