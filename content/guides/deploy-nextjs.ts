import type { Guide } from "../types";
const guide: Guide = {
  id: "deploy-nextjs",
  topic: "deploy",
  title: "How to deploy a Next.js app: Vercel, Cloudflare or a VPS",
  seoTitle: "Deploy a Next.js App: Vercel, Cloudflare or Own VPS",
  description: "Deploy Next.js free on Vercel or Cloudflare, or run it on your own VPS with nginx. Working config, commands and the errors that come on first deploy.",
  question: "How do I deploy a Next.js app?",
  answer: "**Fastest way: push to GitHub and import the project in Vercel, it's live in minutes and free for personal use.** For a business site without paying, use Cloudflare with the OpenNext adapter. For full control use a VPS: run `npm run build`, keep `next start` alive with systemd, and put nginx in front of it. If the app has no server code, export it as static files.",
  tags: "deploy nextjs app free nextjs hosting deploy next.js on vps deploy nextjs cloudflare vercel self host nextjs nginx pm2 docker standalone hostinger",
  updated: "2026-12-24",
  sections: [
    { h: "Choose first", body: [
      { table: { head: ["Way", "Every feature works?", "Cost", "Your work"], rows: [
        ["Vercel", "Yes", "Free for non-commercial, then $20/mo", "Nearly none"],
        ["Cloudflare with OpenNext", "Most", "Free start", "Some config"],
        ["VPS with Node", "Yes", "Price of the VPS", "Setup and updates"],
        ["Docker", "Yes", "Wherever you run it", "Knowing Docker"],
        ["Static export", "No server features", "Free hosts", "Small"],
      ] } },
      "How to choose between the first two is in [Vercel vs Netlify vs Cloudflare](/guides/vercel-vs-netlify-vs-cloudflare).",
      { tip: "Run `npm run build` on your laptop first. Half of the \"deployment errors\" are just build errors which `npm run dev` never showed you." },
    ] },
    { h: "On Vercel", body: [
      { steps: [
        "Push the code to GitHub.",
        "Vercel, Add New, Project, import the repo. It knows Next.js by itself.",
        "Add environment variables before the first deploy.",
        "Deploy. Then Settings, Domains, add yours and copy the DNS records it shows.",
      ] },
      "Changed a variable later? You must redeploy. And `NEXT_PUBLIC_` ones are baked in at build time, so old value stays until the next build. Never put a secret in them, everyone can read it.",
    ] },
    { h: "On your own VPS with nginx", body: [
      "Take a server with 2 GB memory at least, `next build` is hungry and gets killed on 1 GB. Or build elsewhere and copy. Do the [security steps](/guides/secure-linux-server) before.",
      { code: "git clone https://github.com/you/app.git /srv/app\ncd /srv/app\nnpm ci\nnpm run build", label: "Terminal" },
      "Keep it running after you close the terminal:",
      { code: "[Unit]\nDescription=Next.js app\nAfter=network.target\n\n[Service]\nUser=deploy\nWorkingDirectory=/srv/app\nEnvironment=NODE_ENV=production PORT=3000\nExecStart=/usr/bin/npm start\nRestart=always\n\n[Install]\nWantedBy=multi-user.target", label: "/etc/systemd/system/app.service" },
      { code: "sudo systemctl daemon-reload\nsudo systemctl enable --now app", label: "Terminal" },
      "Then nginx in front. Next.js documentation itself recommends a reverse proxy and not opening the Node server directly to internet.",
      { code: "server {\n  listen 80;\n  server_name example.com;\n  location / {\n    proxy_pass http://127.0.0.1:3000;\n    proxy_http_version 1.1;\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-Proto $scheme;\n    proxy_set_header Upgrade $http_upgrade;\n    proxy_set_header Connection 'upgrade';\n  }\n}", label: "/etc/nginx/sites-available/app" },
      "Last, SSL: `sudo certbot --nginx -d example.com`. Certbot edits this file for you.",
      "Using streaming or Suspense, and the page still comes all at once? nginx is buffering. The Next.js docs say to send the header `X-Accel-Buffering: no`.",
    ] },
    { h: "Static export, for sites without a server", body: [
      { code: "import type { NextConfig } from 'next';\n\nconst nextConfig: NextConfig = { output: 'export' };\nexport default nextConfig;", label: "next.config.ts" },
      "After the build you get an `out` folder. Upload it anywhere, even shared hosting, the same way as [any other website](/guides/put-a-website-online). You lose things that need a server: server actions, cookies, on-demand revalidation, default image optimisation.",
    ] },
    { h: "Errors on the first deploy", body: [
      { list: [
        "**Module not found, but works locally:** capital letters in the file name. Linux cares.",
        "**[502 Bad Gateway](/guides/502-bad-gateway) on VPS:** app isn't running, or another port. See `systemctl status app`.",
        "**Build killed with no message:** out of memory. Add swap or build elsewhere.",
        "**500 only in production:** missing environment variable, most times.",
        "**Styles gone after a new deploy:** old page is cached and asks for old files. Clear CDN cache.",
      ] },
    ] },
  ],
  faq: [
    ["Can I deploy Next.js on shared hosting?", "Static export yes, anywhere. Full Next.js only when the plan supports Node.js apps. Hostinger lists Node.js websites on its web plans."],
    ["Do I need Docker?", "No. For one app on one server, systemd is simpler. Docker is helpful with several apps or a team."],
    ["How do I update without downtime on a VPS?", "Build in a new folder, then switch and restart. A restart takes a second or two. For zero gap run two copies behind nginx."],
  ],
  tools: ["nginx-config-generator", "env-example-generator", "secret-scanner", "ssl-check"],
  related: ["vercel-vs-netlify-vs-cloudflare", "free-backend-hosting", "choose-a-vps", "secure-linux-server", "502-bad-gateway"],
  hosts: ["vercel", "cloudflare", "hostinger"],
  sources: [
    { label: "Next.js: deploying", url: "https://nextjs.org/docs/app/getting-started/deploying" },
    { label: "Next.js: self-hosting", url: "https://nextjs.org/docs/app/guides/self-hosting" },
    { label: "OpenNext: Cloudflare adapter", url: "https://opennext.js.org/cloudflare" },
    { label: "Vercel: terms of service", url: "https://vercel.com/legal/terms" },
    { label: "Hostinger: plan parameters and limits", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
  ],
};
export default guide;
