import type { Guide } from "../types";
const guide: Guide = {
  id: "godlike-hosting",
  topic: "games",
  title: "Godlike server hosting: the $1 per GB deal and what comes after",
  seoTitle: "Godlike Server Hosting: Prices, Renewal and Refunds",
  description: "Godlike.host sells game servers at $1 per GB on the first purchase, against a regular $4. The six-month bill, the 7-day refund steps and early renewal.",
  question: "Is Godlike.host good for a game server, and what will I pay after the discount?",
  answer: "**Godlike.host is cheap to try and not cheap to keep.** An 8 GB server is $8.00 on your first purchase, but the listed regular price is $31.99 a month. It lists India as a location, which few game hosts do. Refund is 7 days, first invoice only, and needs a cancellation plus a ticket. Take one month, check your ping, then decide.",
  tags: "godlike server hosting godlike host godlike.host godlike hosting review godlike minecraft server hosting godlike host refund godlike host cancel is godlike host legit godlike free minecraft server",
  updated: "2026-12-24",
  sections: [
    { h: "The first bill and the next bills", body: [
      "Godlike.host's 75% sale is marked \"First Purchase Discount\" on its plan cards. The regular price is on the same card. That one is your number.",
      { table: { head: ["Plan", "RAM", "First purchase", "Regular, monthly", "Regular, each for 4", "Regular, each for 6"], rows: [
        ["Double", "2 GB", "$2.00", "$7.99", "$2.00", "$1.33"],
        ["Quadro", "4 GB", "$4.00", "$15.99", "$4.00", "$2.67"],
        ["Ultra", "6 GB", "$6.00", "$23.99", "$6.00", "$4.00"],
        ["Unstoppable", "8 GB", "$8.00", "$31.99", "$8.00", "$5.33"],
        ["Immortal", "12 GB", "$12.00", "$47.99", "$12.00", "$8.00"],
      ], caption: "Minecraft Java plans on godlike.host, as of December 2026. Tax may be extra." } },
      "Six months on the 8 GB plan, if the discount covers one month: 8.00 + 5 × 31.99 = **$167.95**, so $27.99 a month on average. The ad says $8.",
      "Its menu also shows some \"starting at\" prices with about 20% off, like $12.79 where the regular is $15.99. So other discounts exist. We couldn't confirm what a renewal really gets, therefore read the renewal line in the order page. A sale countdown is running there. Ignore the clock and read.",
      { tool: "hosting-true-cost", why: "Put the first price and the regular price. See the full year, not the first month." },
    ] },
    { h: "Getting your money back takes two steps", body: [
      "Godlike.host does not refund automatically when you cancel. Its help page wants both steps inside 7 calendar days of the first payment:",
      { steps: [
        "Back up your world: download it by SFTP or from the panel.",
        "In the billing portal open **Services**, select the product, click **Request Cancellation** and finish all the steps in the popup.",
        "Straight after, open a **support ticket** in the Billing Panel and ask for the refund.",
      ] },
      "The policy says: \"Any subsequent payments, including service renewals or second invoices, are strictly non-refundable.\" And the guarantee is once per customer per calendar year.",
      "Don't expect the full amount always. The terms allow them to deduct payment processing fees, and at their discretion the cost of setup work, even when setup was offered free. EU consumers have a separate 14-day legal right, which this guarantee doesn't replace.",
      { warn: "Some reviews still mention a 3-day refund. The company's terms and both help pages said 7 days when we read them on 24 December 2026. Read the date on any review, ours too." },
    ] },
    { h: "The renewal is charged up to 3 days early", body: [
      "Godlike.host servers renew automatically, and the first charge attempt is 3 days before the due date. So cancelling on the last day can be too late. You get one reminder email, before the first renewal only. After that, no more reminders.",
      "Paid by PayPal? Cancel the automatic payment inside PayPal as well. In a 2024 Reddit complaint a customer said they were charged after cancelling and called the company a scam. Godlike.host answered on its blog that PayPal's agreement had stayed active, and that the payment was refunded. That's the company's version; we didn't open the original post. The lesson is good either way: close it at both ends.",
      "When the term finishes, their help page says all files are permanently deleted.",
    ] },
    { h: "Does it have a server in India?", body: [
      "Yes on paper. The Godlike.host home page lists USA East, West and Central, Canada, Europe, Asia, India and Australia, and says you can move for free. But its About page doesn't mention India, and its gaming VPS page names only Ashburn, Portland, Amsterdam, Frankfurt and Singapore.",
      "So select your game in the order form and see if India appears **for that game**, before paying. If it isn't there you'd get Singapore or Europe, and then hosts with Mumbai in writing are better. They're in [how to choose a game server host](/guides/game-server-hosting).",
    ] },
    { h: "Free server: okay for a look, not for a world", body: [
      "Godlike.host has a free 2 GB Minecraft server. It runs 3 hours, then waits about one hour before the next start, with limited panel features and one location. Use it to see if you like the panel. Don't build your castle on it.",
      "Paid servers get 3 backup slots, kept on separate storage, plus a personal firewall and DDoS protection. The terms still put backups on you: they say the client must make copies \"independently and regularly\".",
    ] },
    { h: "Take it or leave it", body: [
      { table: { head: ["Situation", "Verdict"], rows: [
        ["Trying modded Minecraft for one month", "Take it. $6 to $8 is a low risk"],
        ["Group in India and the India location shows for your game", "Take a month, measure, then compare"],
        ["Same 8 GB server for a whole year", "Leave it, unless your renewal is much below $31.99"],
        ["You forget to cancel things", "Leave it"],
        ["Abiotic Factor for six", "Leave it. Others list 6 slots near $10"],
      ] } },
      "On that last one: Godlike.host's Abiotic Factor page has a paragraph about taming dinosaurs on an island. That's a different game altogether. The server may be fine, but don't learn the game from that page. Use our [Abiotic Factor server guide](/guides/abiotic-factor-server-hosting).",
      "We wrote this from the company's prices, terms and help pages. No server was rented. TechRadar's review liked the easy panel but wrote that support reply times can be inconsistent; Godlike.host itself claims about five minutes.",
      "Comfortable with Linux? Its own gaming VPS is 4 GB for $15.99 or 8 GB for $31.99, both shown as reduced prices ($19.99 and $39.99 before). A plain VPS is often less, see [VPS prices in India](/guides/vps-in-india).",
    ] },
  ],
  faq: [
    ["Is Godlike.host legit?", "It's a registered business: the terms name a Delaware LLC and a Romanian company, Godlike Digital Solutions, and it says it was founded in 2021. Legit doesn't mean cheap. Check the renewal price."],
    ["Can I upgrade later?", "Yes, from the panel, and you pay the difference pro rata. The terms say an upgrade payment is not refundable once applied. For going down, they ask you to contact support."],
    ["Which is better, Godlike or ZAP-Hosting?", "For keeping a server many months, [ZAP-Hosting](/guides/zap-hosting) shows lower normal prices (4 GB Minecraft at €7.49 against $15.99). Godlike.host lists India, ZAP-Hosting doesn't. For Rust, look at [Pine Hosting](/guides/pine-hosting) also."],
  ],
  tools: ["hosting-true-cost", "bandwidth", "ip-location"],
  related: ["game-server-hosting", "zap-hosting", "pine-hosting", "abiotic-factor-server-hosting", "hosting-renewal-prices"],
  sources: [
    { label: "Godlike.host: home page (locations, backups, free server)", url: "https://godlike.host/" },
    { label: "Godlike.host: Minecraft plans", url: "https://godlike.host/minecraft-server-hosting/" },
    { label: "Godlike.host: Abiotic Factor plans", url: "https://godlike.host/abiotic-factor-server-hosting/" },
    { label: "Godlike.host: terms of service", url: "https://godlike.host/terms-of-service/" },
    { label: "Godlike.host: how to request a refund", url: "https://godlike.host/refund-en" },
    { label: "Godlike.host: how to request a cancellation", url: "https://godlike.host/knowledgebase/cancellation-en-db/" },
    { label: "Godlike.host: gaming VPS", url: "https://godlike.host/gaming-vps/" },
    { label: "Godlike.host: about", url: "https://godlike.host/about-godlike-host/" },
    { label: "Godlike.host blog: its answer to the 2024 complaint", url: "https://godlike.host/godlike-host-and-scam-accusations-what-actually-happened-blog/" },
    { label: "BestUSAVPS: a guide that gives a 3-day refund window", url: "https://bestusavps.com/guides/godlike-vps-first-days/" },
    { label: "TechRadar: Godlike Minecraft hosting review", url: "https://www.techradar.com/computing/software/godlike-minecraft-server-hosting" },
  ],
};
export default guide;
