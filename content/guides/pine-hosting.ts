import type { Guide } from "../types";
const guide: Guide = {
  id: "pine-hosting",
  topic: "games",
  title: "Pine Hosting: plans, the 48-hour refund and who it fits",
  seoTitle: "Pine Hosting: Game Server Prices and Refund Rules",
  description: "Pine Hosting is a UK game server host for Rust, Minecraft and more. Plan prices, why the 30% yearly discount cancels your refund, and its eight locations.",
  question: "What is Pine Hosting and is it worth it?",
  answer: "**Pine Hosting is a UK company that rents game servers, mainly for people running Rust, Minecraft or Palworld.** Rust starts at $14.99 a month for 8 GB, Minecraft at $6 for 2 GB. It has no location in Asia, so for players in India it's a poor fit. Buy monthly first: only a new client's first monthly order can be refunded, within 48 hours.",
  tags: "pine hosting pinehosting pine hosting review pine hosting rust server pine hosting minecraft pine hosting refund pinehosting.com pine hosting locations pine hosting dedicated server",
  updated: "2026-12-24",
  sections: [
    { h: "Read this before you pick yearly", body: [
      "Pine Hosting shows up to 30% off for longer billing, but its terms say \"non-monthly terms are non-refundable\". The discount and the refund can't be had together.",
      "The full rule, from the terms: eligible orders by newly registered clients can be refunded \"within the first 48 hours of the creation of the server in our database\". Not from your payment, they say the two can differ by several hours. More conditions:",
      { list: [
        "First order only, and you must give a reason in a ticket. \"Refunds cannot be requested without probable cause.\"",
        "Paid by crypto or CoinGate: no refund \"under any circumstances\".",
        "Add-ons and domains: no refund.",
        "If you open a payment dispute, they can terminate your services, whatever the result is.",
      ] },
      "In money: the 4 GB Valheim plan is $12.00 a month, $144.00 a year. With 30% off it comes to $100.80, saving $43.20. But that $100.80 is locked from the first minute. One month costs $12 and tells you nearly everything. See [how other hosts handle refunds](/guides/hosting-refund-policy).",
    ] },
    { h: "Plan prices for the popular games", body: [
      "Pine Hosting publishes three ready plans per game plus a custom one. Prices are monthly, as of December 2026.",
      { table: { head: ["Game", "Small", "Middle", "Large"], rows: [
        ["Rust", "$14.99, 8 GB, 50 slots", "$29.99, 12 GB, 75 slots", "$38.99, 16 GB, 100 slots"],
        ["Palworld", "$14.99, 8 GB, 12 slots", "$25.99, 10 GB, 16 slots", "$39.99, 12 GB, 32 slots"],
        ["Minecraft", "$6.00, 2 GB", "$15.00, 4 GB", "$30.00, 8 GB"],
        ["Valheim", "$12.00, 4 GB", "$21.00, 6 GB", "$30.00, 8 GB"],
      ], caption: "From pinehosting.com, monthly billing in US dollars. The site also shows GBP and EUR. Tax may be added." } },
      "The front page says Minecraft \"from $3.00\" and Valheim \"from $6.00\". Probably those are smaller custom builds, since the first ready plan costs double. Fine, but don't compare a \"from\" price with another host's real plan.",
      { h3: "Is the RAM enough?" },
      "Rust's own wiki asks for 12 GB of free RAM for a server, so look at Pine Hosting's middle plan, not the first. Palworld's official documents say 16 GB, and that 8 GB starts but can crash from low memory. None of the three Palworld plans above reaches 16 GB. For a small group it may run, ask support before you buy.",
    ] },
    { h: "Which games it has, and which it doesn't", body: [
      "Pine Hosting's game page lists 20: Rust, Minecraft, Project Zomboid, Palworld, Valheim, Hytale, 7 Days to Die, Enshrouded, Satisfactory, ARK, FiveM, GMod, Terraria, Factorio, Unturned, Luanti, The Isle, Soulmask, S&Box and Windrose.",
      "Abiotic Factor is not in the list. For it, go to our [Abiotic Factor hosting comparison](/guides/abiotic-factor-server-hosting).",
      "Rust is clearly the strong side. There's a wipe scheduler and plugin installer, and the official Rust wiki links to Pine Hosting's RAM calculator as one of the tools for estimating memory. Use the calculator even if you buy elsewhere.",
    ] },
    { h: "Where the servers are", body: [
      "Pine Hosting lists Germany, Finland, the United Kingdom, Virginia, Texas, California, Quebec and Sydney. Nothing in India, Singapore or anywhere else in Asia.",
      "For friends in Mumbai or Delhi that means every action travels to Europe or Australia and back. You can feel it in Rust PvP. In slow building games less so. If your players are in India, choose from [hosts that list Mumbai](/guides/game-server-hosting) instead.",
      "Players in Europe or North America: no such problem, choose the nearest.",
    ] },
    { h: "Monthly cost for a small group", body: [
      { table: { head: ["Plan", "Total", "4 friends", "6 friends"], rows: [
        ["Minecraft, 4 GB", "$15.00", "$3.75 each", "$2.50 each"],
        ["Valheim, 4 GB", "$12.00", "$3.00 each", "$2.00 each"],
        ["Palworld, 8 GB", "$14.99", "$3.75 each", "$2.50 each"],
        ["Rust, 12 GB", "$29.99", "$7.50 each", "$5.00 each"],
      ] } },
      "Pine Hosting isn't the cheapest for Minecraft. [ZAP-Hosting](/guides/zap-hosting) shows 4 GB for €7.49. [Godlike.host](/guides/godlike-hosting) is $4.00 on first purchase and $15.99 regular. What the extra buys here is people, on paper at least: 24/7 support, and free migration of your files from the old host. We have not used the support, so read recent reviews on that point.",
    ] },
    { h: "Cancel, renew, and what happens if you forget", body: [
      "Pine Hosting tries to charge a saved card again until you cancel from the client area. No contract, you can stop any time.",
      "Miss an invoice and the server is suspended a few days after the due date. The terms say termination comes 7 days after the invoice is due. That's short, so don't go on a long holiday with an unpaid bill. Also from the terms: Pine Hosting won't be held liable for any data loss, under any circumstances. Download your world, every week.",
    ] },
    { h: "Dedicated machines", body: [
      "Pine Hosting's dedicated servers start at $100 a month: Ryzen 5 5600 with 64 GB in Texas, or an Intel i7 7700 with 64 GB in Finland or Germany. They're unmanaged, so updates and security are your job. Six friends don't need this. A Rust network with several servers may. The [dedicated hosting guide](/guides/dedicated-hosting) explains when it makes sense.",
    ] },
  ],
  faq: [
    ["Is this the right Pine Hosting?", "If you want game servers, yes: pinehosting.com, run by Pine Hosting LTD, registered in England and Wales, number 13506818. Its own pages sell game servers and dedicated servers, not normal website hosting plans."],
    ["Does Pine Hosting have a free trial?", "No. Its FAQ says so, and points to the 48-hour refund instead."],
    ["Can I change the plan later?", "Yes. The FAQ says upgrades and downgrades are instant in the client area. So start small."],
    ["Did you test it?", "No. All of this is from Pine Hosting's published prices, FAQ and terms, read on 24 December 2026."],
  ],
  tools: ["hosting-true-cost", "vps-size-calculator", "ip-location"],
  related: ["game-server-hosting", "zap-hosting", "godlike-hosting", "abiotic-factor-server-hosting", "hosting-refund-policy"],
  sources: [
    { label: "Pine Hosting: home page and locations", url: "https://pinehosting.com/" },
    { label: "Pine Hosting: terms of service", url: "https://pinehosting.com/terms" },
    { label: "Pine Hosting: FAQ", url: "https://pinehosting.com/faq" },
    { label: "Pine Hosting: all games", url: "https://pinehosting.com/games" },
    { label: "Pine Hosting: Rust plans", url: "https://pinehosting.com/rust" },
    { label: "Pine Hosting: Minecraft plans", url: "https://pinehosting.com/minecraft" },
    { label: "Pine Hosting: Palworld plans", url: "https://pinehosting.com/palworld" },
    { label: "Pine Hosting: Valheim plans", url: "https://pinehosting.com/valheim" },
    { label: "Pine Hosting: dedicated servers", url: "https://pinehosting.com/dedicated" },
    { label: "Rust wiki: creating a server", url: "https://wiki.facepunch.com/rust/Creating-a-server" },
    { label: "Palworld: server requirements", url: "https://docs.palworldgame.com/getting-started/requirements/" },
    { label: "Godlike.host: Minecraft plans", url: "https://godlike.host/minecraft-server-hosting/" },
    { label: "ZAP-Hosting: Minecraft servers", url: "https://zap-hosting.com/en/minecraft-server-hosting" },
  ],
};
export default guide;
