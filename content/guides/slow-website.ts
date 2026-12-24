import type { Guide } from "../types";
const guide: Guide = {
  id: "slow-website",
  topic: "wordpress",
  title: "Why is my website slow? Find the one real reason",
  seoTitle: "Why Is My Website Slow? Find and Fix the Real Cause",
  description: "Is it your server or your page? One number tells you. Then fix images, caching, plugins and wp-admin in the order that gives the most speed.",
  question: "Why is my website so slow and how do I speed it up?",
  answer: "**Check time to first byte. Over about 0.8 second, the server is slow: no caching, heavy plugins or a weak plan. Under that, the page is heavy: big images and too many scripts.** Fix the right half only. For most WordPress sites, page caching plus properly sized images is the largest gain, and both are free.",
  tags: "why is my website slow website slow loading wordpress slow loading slow wordpress admin speed up wordpress website speed test core web vitals ttfb page speed",
  updated: "2026-12-24",
  sections: [
    { h: "Is it the server or the page?", body: [
      { tool: "response-time", why: "Shows time to first byte. Run it three times and take the middle one, since the first may be uncached." },
      { table: { head: ["First byte", "Whole page", "Where the problem is"], rows: [
        ["Slow", "Slow", "Server first. Caching, plugins, hosting"],
        ["Fast", "Slow", "Page. Images, fonts, scripts"],
        ["Fast", "Fast", "Your own internet or phone. Ask a friend to open it"],
        ["Sometimes slow", "Sometimes slow", "Busy hours, or a scheduled job like backup"],
      ] } },
      "Upgrading hosting for a page with 12 MB of photos does nothing. People do it each day.",
    ] },
    { h: "When the server is slow", body: [
      { h3: "Turn on page caching" },
      "WordPress documentation says the caching part gives the biggest benefit for smallest hassle. If the host uses LiteSpeed, take LiteSpeed Cache. Otherwise any one known plugin. Two caching plugins together is worse than none.",
      { tool: "cache-check", why: "After switching it on, load the page twice. The second time should say HIT." },
      { h3: "Find the heavy plugin" },
      "Install Query Monitor, open a slow page, sort the queries by component. The top name is your answer. Remove Query Monitor when done. Usual heavy ones are page builders, related posts, statistics inside WordPress, and security scans running in daytime.",
      { h3: "Use a current PHP version" },
      "WordPress recommends PHP 8.3 or greater. Being on 7.4 is slower and gets no security fixes. Change it in panel, check the site, and go back if something breaks.",
      { h3: "Server far from visitors" },
      "Customers in India and server in America means every uncached click crosses the world. CDN helps for images only. Consider moving to [an Indian location](/guides/vps-in-india).",
    ] },
    { h: "When the page is heavy", body: [
      { steps: [
        "**Images.** Resize to the width shown, about 1600 px for a full banner. Save as WebP. A photo should be under 200 KB mostly.",
        "**Don't lazy-load the top image.** Everything below it, yes.",
        "**Remove scripts nobody needs:** old chat widget, second analytics, the popup from last Diwali.",
        "**Fonts.** Two weights are enough. Four families is a wedding card.",
        "**Video.** Use a picture that loads the player on click.",
        "**Set width and height on images,** so the page doesn't jump.",
      ] },
      { tool: "page-size", why: "Lists what's inside the page by weight. Begin at the top of the list." },
    ] },
    { h: "The three scores Google looks at", body: [
      { table: { head: ["Name", "Means", "Good is"], rows: [
        ["LCP", "When the main thing shows", "2.5 seconds or less"],
        ["INP", "How fast it reacts to a tap", "200 ms or less"],
        ["CLS", "How much things jump", "0.1 or less"],
      ] } },
      "Google measures from real Chrome users over the last 28 days. So after fixing, the report stays bad for some weeks. Don't lose heart, and don't start changing again.",
      "Also, don't run after 100 out of 100. A 75 that feels quick on a cheap phone is better than 98 with half the features removed.",
    ] },
    { h: "Only wp-admin is slow", body: [
      "Admin is never cached, so it shows the true power of your [WordPress hosting](/guides/wordpress-hosting). Shops feel this most, see [WooCommerce hosting](/guides/woocommerce-hosting). Reduce dashboard widgets, remove plugins you don't use, raise the memory limit to 256 MB, and delete old revisions. If it's still over three seconds with ten plugins or less, the plan is weak.",
    ] },
    { h: "When hosting really is the reason", body: [
      "Make a blank test page on same hosting, only one line of text in a `.html` file. If that is also slow to first byte, it's the host. No plugin can repair it. See [how much traffic hosting can take](/guides/hosting-for-traffic), and [how to move](/guides/move-website-no-downtime) without any gap.",
    ] },
  ],
  faq: [
    ["Does website speed affect Google ranking?", "A bit. It's one signal, and good content still wins over a faster empty page. Visitors leaving is the bigger loss."],
    ["Will a CDN fix my slow website?", "It fixes slow images for people far away. A slow database stays slow, unless the CDN is caching the HTML too."],
    ["Why is it slow only on mobile?", "Phone processors are weaker, so scripts hurt more there. Remove scripts before you touch images."],
  ],
  tools: ["response-time", "page-speed", "page-size", "cache-check", "cdn-check", "tech-stack"],
  related: ["hosting-for-traffic", "unlimited-hosting-limits", "woocommerce-hosting", "move-website-no-downtime", "shared-vs-vps"],
  sources: [
    { label: "WordPress: optimisation", url: "https://developer.wordpress.org/advanced-administration/performance/optimization/" },
    { label: "WordPress: requirements", url: "https://wordpress.org/about/requirements/" },
    { label: "Google: about PageSpeed Insights", url: "https://developers.google.com/speed/docs/insights/v5/about" },
  ],
};
export default guide;
