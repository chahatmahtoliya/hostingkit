import type { Guide } from "../types";
const guide: Guide = {
  id: "free-backend-hosting",
  topic: "deploy",
  title: "Free backend hosting: what still works and where it sleeps",
  seoTitle: "Free Backend Hosting: Node, Python and Databases",
  description: "Render, Cloudflare Workers, Oracle and Railway compared for free Node and Python hosting. Sleep times, database limits, and which one asks for a card.",
  question: "Where can I host a backend for free?",
  answer: "**Render is the simplest free place for a Node or Python API, but it sleeps after 15 minutes and takes about a minute to wake.** If that's not okay, Cloudflare Workers doesn't sleep and gives 100,000 requests a day, though your code must fit its runtime. For database use Neon or Supabase, not Render's free Postgres, because that expires after 30 days.",
  tags: "free backend hosting free nodejs hosting free python hosting host api free without credit card for students render railway cloudflare workers oracle free tier supabase neon free database",
  updated: "2026-12-24",
  sections: [
    { h: "Free plans compared", body: [
      { table: { head: ["Where", "What's free", "The catch"], rows: [
        ["Render", "750 hours a month for web services", "Sleeps after 15 idle minutes. Files you save are lost"],
        ["Cloudflare Workers", "100,000 requests a day", "10 ms CPU per request, not a normal server"],
        ["Oracle Always Free", "Arm VM, 2 cores and 12 GB in total", "Idle machines may be taken back. You manage Linux"],
        ["Railway", "$5 of usage credit every month, no card, doesn't expire", "1 project, 0.5 GB RAM per service, sleeps after few idle minutes"],
        ["Vercel Hobby", "Functions with your frontend", "Personal use only"],
      ], caption: "From each provider's documents, December 2026. These change often." } },
      "Many old lists still say Oracle gives 4 cores and 24 GB. Its documents now say 2 OCPUs and 12 GB for Always Free accounts. Check the date of any list before planning on it. This one too.",
    ] },
    { h: "Pick by what you're building", body: [
      { list: [
        "**College project or demo:** Render. Open the link five minutes before your turn, so it's awake.",
        "**Webhook or small API:** Cloudflare Workers.",
        "**Discord or Telegram bot that must stay online:** not a sleeping plan. Oracle VM, or pay a little.",
        "**Portfolio with contact form:** no backend needed. A form service or one function is enough.",
        "**Real customers:** pay. Render itself writes not to use free instances for production.",
      ] },
    ] },
    { h: "Free database, separately", body: [
      { table: { head: ["Service", "Free", "Catch"], rows: [
        ["Neon", "Postgres, 100 compute hours a month per project, no card", "Compute stops when idle, wakes itself"],
        ["Supabase", "Postgres 500 MB, login and storage included", "Project pauses after 1 week without activity"],
        ["Render Postgres", "1 GB", "Expires 30 days after creation"],
      ] } },
      { warn: "Render's free database becomes inaccessible at 30 days, with 14 days of grace to upgrade. Students lose the whole project like this in the week of submission. Keep a dump." },
      { code: "pg_dump \"$DATABASE_URL\" > backup.sql", label: "Terminal" },
    ] },
    { h: "Deploy on Render, the short version", body: [
      { steps: [
        "Push code to GitHub, without `node_modules` and `.env`.",
        "Render dashboard, New, Web Service, choose the repo.",
        "Build command `npm install`, start command `node server.js`. For Python `pip install -r requirements.txt` and `gunicorn app:app`.",
        "Choose Free instance. Add environment variables.",
        "Make the app listen like this:",
      ] },
      { code: "const port = process.env.PORT || 3000;\napp.listen(port, '0.0.0.0', () => console.log('up on', port));", label: "server.js" },
      "First visit after a sleep takes about a minute and shows a loading page. Your code isn't slow, it's just waking up.",
      "Another surprise: free Render services can't send on SMTP ports 25, 465 or 587. For OTP or email use a provider's HTTP API.",
    ] },
    { h: "Keeping it awake with pings, is it okay?", body: [
      "People set a cron that calls the app every 10 minutes. 750 hours is enough for one service all month, 31 days is 744. Two services awake all the time will finish the hours in the middle of month and both stop. For a project that matters, the cheapest paid plan is less headache.",
    ] },
    { h: "When to stop being free", body: [
      "When somebody would call you if it goes down. Then either a paid platform plan, or a small [VPS](/guides/choose-a-vps) where three or four apps run together for one price. VPS is cheaper per app, platform is cheaper in time.",
    ] },
  ],
  faq: [
    ["Which one works without a credit card?", "Neon and Railway both say no card needed. For others look at the signup page, it changes. Oracle asks for a card to verify you."],
    ["Can I use Hostinger for Node.js?", "Yes, its web plans support Node.js sites inside the website limit. It isn't free though, apart from a 12 month free plan shown to some accounts."],
    ["Is there free hosting for a Next.js app?", "Yes, see [deploy Next.js](/guides/deploy-nextjs), and the [comparison](/guides/vercel-vs-netlify-vs-cloudflare)."],
  ],
  tools: ["status-code", "response-time", "env-example-generator", "secret-scanner", "gitignore-generator"],
  related: ["deploy-nextjs", "vercel-vs-netlify-vs-cloudflare", "free-hosting", "choose-a-vps"],
  hosts: ["render", "cloudflare", "vercel", "hostinger"],
  sources: [
    { label: "Render: free instances", url: "https://render.com/docs/free" },
    { label: "Cloudflare Workers: limits", url: "https://developers.cloudflare.com/workers/platform/limits/" },
    { label: "Oracle: Always Free resources", url: "https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm" },
    { label: "Railway: pricing", url: "https://railway.com/pricing" },
    { label: "Neon: pricing", url: "https://neon.com/pricing" },
    { label: "Supabase: pricing", url: "https://supabase.com/pricing" },
    { label: "Vercel: terms of service", url: "https://vercel.com/legal/terms" },
    { label: "Hostinger: Free plan limits", url: "https://www.hostinger.com/support/hostinger-free-plan-limits/" },
  ],
};
export default guide;
