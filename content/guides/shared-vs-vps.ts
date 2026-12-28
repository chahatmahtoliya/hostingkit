import type { Guide } from "../types";
const guide: Guide = {
  id: "shared-vs-vps",
  topic: "buying",
  title: "Shared hosting vs VPS: which one do you need?",
  seoTitle: "VPS vs Shared Hosting: Cost, Limits, Which to Buy",
  description: "Shared hosting is managed for you, a VPS is a server you look after. A clear rule, four-year cost in India, security, and signs you've outgrown shared.",
  question: "Should I buy shared hosting or a VPS?",
  answer: "**Take shared hosting for WordPress, blogs and small business sites. Take a VPS when you must run your own app, or you've hit shared limits after caching.** Shared means the company looks after the server. VPS means you do: updates, firewall, backups, all of it. If nobody in your team knows Linux, stay on shared.",
  tags: "vps vs shared hosting shared hosting vs vps managed vps what is vps vps meaning vps hosting difference between shared and vps shared hosting cloud hosting vs vps",
  updated: "2026-12-24",
  sections: [
    { h: "Flat or house, that's the difference", body: [
      "Shared hosting is a flat in a building. Water, guard and lift are somebody's job. Neighbours are noisy sometimes. A VPS (virtual private server) is a small house of your own. Your space is fixed, you can break a wall if you like, and when the tap leaks at midnight, it's you.",
      { table: { head: ["", "Shared", "VPS"], rows: [
        ["Who updates the server", "Host", "You"],
        ["Run Node, Python, Docker", "Sometimes, limited", "Anything"],
        ["Memory", "Small, with a cap on PHP workers", "Fixed, all yours"],
        ["Email included", "Often", "No, and don't run your own"],
        ["Mistake can take site down", "Hard to do", "Easy to do"],
        ["Hours per month from you", "Nearly zero", "A few, more in first month"],
      ] } },
    ] },
    { h: "Price in India, same company", body: [
      { table: { head: ["Hostinger plan", "First price", "Renews at", "You get"], rows: [
        ["Premium (shared)", "₹149/mo", "₹449/mo", "1 core, 2 GB, 20 GB disk, 3 sites"],
        ["Unlimited (shared)", "₹249/mo", "₹649/mo", "2 cores, 3 GB, 50 GB disk"],
        ["KVM 1 (VPS)", "₹599/mo", "₹999/mo", "1 core, 4 GB, 50 GB disk"],
        ["KVM 2 (VPS)", "₹799/mo", "₹1,199/mo", "2 cores, 8 GB, 100 GB disk"],
      ], caption: "Hostinger India, December 2026, before GST. Shared is 48 months prepaid, VPS is 24." } },
      "Per month the gap looks small. Over four years it isn't, because the VPS price is locked for only 24 months:",
      { table: { head: ["Four years of", "Sum", "Total before GST"], rows: [
        ["Premium, shared", "₹7,152 once", "₹7,152"],
        ["Unlimited, shared", "₹11,952 once", "₹11,952"],
        ["KVM 1, VPS", "₹14,376 + ₹999 × 24", "₹38,352"],
        ["KVM 2, VPS", "₹19,176 + ₹1,199 × 24", "₹47,952"],
      ], caption: "Our arithmetic from the prices above, as of December 2026." } },
      "So on money, VPS vs shared hosting is about three to one here. And count your time. Two hours a month at even ₹500 an hour is ₹1,000 more every month.",
    ] },
    { h: "Which one is safer", body: [
      "A well-kept VPS is better separated. A forgotten VPS is worse than any shared plan.",
      "On shared hosting the company patches the server, and you look after only your site: updates, plugins, passwords. On a VPS nobody else's site can use up your memory, but open ports, old packages and SSH logins are your headache. Handling customer data doesn't mean you need a VPS. It means somebody must patch it, every month, by name.",
    ] },
    { h: "Signs you've outgrown shared", body: [
      "One sign alone isn't enough. Two or three together, start planning.",
      { list: [
        "Panel shows CPU or PHP workers at the top at the same hour daily, **with caching already on**.",
        "You see [502](/guides/502-bad-gateway) or 503 on busy days, and host says it's your usage.",
        "You need something they don't permit: Redis, a queue worker, websockets, long jobs.",
        "wp-admin is slow though the public pages are quick, and you have removed heavy plugins.",
      ] },
      "Slow site by itself isn't a sign. Usually it's images or plugins, and you'll carry the same slowness to the VPS. Try [fixing a slow website](/guides/slow-website) first, it's free.",
    ] },
    { h: "Middle options people forget", body: [
      "**Managed VPS** is a VPS where the host does updates and monitoring. DreamHost's starts at $13.75 a month for the first year and renews at $31.99, for 2 cores and 2 GB (December 2026). You pay more for a smaller machine, and what you buy is the person.",
      "**[Managed WordPress](/guides/wordpress-hosting)** takes away server work if WordPress is all you run. **App platforms** like Render or Railway run your code from GitHub and you never see Linux. **A VPS with a panel** is easier than plain one, but updates are still yours.",
      "All seven types are side by side in [types of web hosting](/guides/start-here). If your reason for VPS is only \"I heard it's faster\", one of these fits you better. And above VPS there is [dedicated hosting](/guides/dedicated-hosting), a full machine, which very few sites need. Know the type already? Take [our pick for your situation](/guides/best-web-hosting), or filter [shared hosts](/providers/shared) and [VPS hosts](/providers/vps) by location.",
    ] },
    { h: "If you decide on a VPS", body: [
      { steps: [
        "Work out the size with [choose a VPS](/guides/choose-a-vps). Most first servers are bought too big.",
        "Visitors in India? Pick a location in India. Options are in [VPS in India](/guides/vps-in-india).",
        "Do the [first hour security steps](/guides/secure-linux-server) before putting anything on it.",
        "Move the site using [this order](/guides/move-website-no-downtime), and keep shared plan running for a week.",
      ] },
      { tool: "vps-size-calculator", why: "Tell it what you'll run. It gives memory and CPU to look for, so you don't pay double." },
    ] },
  ],
  faq: [
    ["What is the full form of VPS?", "Virtual Private Server. One big machine is cut in parts by software, and each part behaves like its own computer."],
    ["Is cloud hosting the same as VPS?", "Close. Cloud normally bills by hour and you can resize any time. A VPS plan is often fixed and prepaid. The server inside feels the same."],
    ["Can I switch from shared to VPS later?", "Yes, and starting on shared is the normal way. Files and database are copied, then DNS is changed. Some hosts call it an upgrade, but ask if they move the site or you do."],
    ["Can WordPress run on a VPS?", "Yes, and well. You'll install the web server, PHP and database yourself, or use a panel for it."],
  ],
  tools: ["vps-size-calculator", "hosting-true-cost", "response-time"],
  related: ["choose-a-vps", "vps-in-india", "best-web-hosting", "dedicated-hosting", "unlimited-hosting-limits", "secure-linux-server", "hosting-for-traffic"],
  hosts: ["hostinger", "render", "dreamhost"],
  sources: [
    { label: "Hostinger India: web hosting plans", url: "https://www.hostinger.com/in/web-hosting" },
    { label: "Hostinger India: VPS plans", url: "https://www.hostinger.com/in/vps-hosting" },
    { label: "Hostinger: plan parameters and limits", url: "https://www.hostinger.com/support/6976044-parameters-and-limits-of-hosting-plans-in-hostinger/" },
    { label: "DreamHost: managed VPS price", url: "https://www.dreamhost.com/hosting/shared/" },
  ],
};
export default guide;
