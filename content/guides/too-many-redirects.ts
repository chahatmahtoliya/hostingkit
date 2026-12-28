import type { Guide } from "../types";
const guide: Guide = {
  id: "too-many-redirects",
  topic: "errors",
  title: "ERR_TOO_MANY_REDIRECTS: how to stop the loop",
  seoTitle: "ERR_TOO_MANY_REDIRECTS: How to Fix the Redirect Loop",
  description: "Two settings keep sending the browser back and forth. Fix the Cloudflare Flexible loop, WordPress address mismatch and .htaccess rules step by step.",
  question: "How do I fix ERR_TOO_MANY_REDIRECTS?",
  answer: "**Two rules are fighting: one sends the browser to address A, the other sends it back to B, forever.** Visitor: delete cookies for that one site and retry. Owner on Cloudflare: change SSL/TLS mode from Flexible to Full, that's the classic cause. Otherwise check that both WordPress addresses match, and that only one place forces HTTPS.",
  tags: "err_too_many_redirects too many redirects redirected you too many times redirect loop cloudflare flexible safari chrome iphone wordpress",
  updated: "2026-12-24",
  sections: [
    { h: "Visitor? Clear cookies for that one site", body: [
      "In Chrome click the icon left of the address, open cookies and site data, and delete them for the site. No need to wipe your whole browser. On iPhone it's Settings, Apps, Safari, Advanced, Website Data, then search the site and remove it.",
      "Try a private window too. If it loads there, cookies were the problem. If it loops there also, the website itself is broken, like with a [500 error](/guides/500-internal-server-error), and you can't do anything from your side.",
    ] },
    { h: "Owner? See the loop first", body: [
      { tool: "redirects", why: "Every hop is listed in order. The two addresses that keep repeating tell you which two settings are fighting." },
      { table: { head: ["What repeats", "Likely cause"], rows: [
        ["`http://` and `https://`", "Cloudflare Flexible mode, or HTTPS forced in two places"],
        ["`www` and non-`www`", "Host redirects one way, WordPress the other way"],
        ["With and without a slash at the end", "Two rewrite rules in .htaccess or nginx"],
        ["Same address again and again", "A plugin, a login cookie or a cached redirect"],
        ["`/wp-login.php` in circles", "Cookies, or wrong site address"],
      ] } },
      "Terminal person? `curl -sIL https://yoursite.com | grep -iE 'HTTP/|location'` shows the same.",
    ] },
    { h: "The Cloudflare loop, and why Flexible does it", body: [
      "In Flexible mode Cloudflare talks to your server by plain HTTP. Your server sees HTTP and says go to HTTPS. Cloudflare again asks by HTTP. And round it goes. Cloudflare documents exactly this.",
      { steps: [
        "Make sure your server has its own certificate, otherwise you get [SSL errors](/guides/ssl-certificate-errors) next. Most hosts give a free one.",
        "Cloudflare dashboard, your domain, SSL/TLS, Overview. Change to **Full (strict)**.",
        "Certificate on the server is self-signed or expired? Use **Full** for now and fix the certificate, then go strict.",
      ] },
      { warn: "If there is no certificate on your server at all, Full will show a 525 or 526 error in place of the loop. Install the certificate before switching." },
      "It works the other way too. In Full mode, a server that pushes HTTPS back to HTTP makes a loop. Remove that rule.",
    ] },
    { h: "Fix WordPress addresses", body: [
      "Settings, General. WordPress Address and Site Address both should start with `https://`, and both with www or both without. If you can't log in because of the loop, force them from the file:",
      { code: "define( 'WP_HOME', 'https://example.com' );\ndefine( 'WP_SITEURL', 'https://example.com' );", label: "wp-config.php" },
      "Behind a proxy or load balancer, WordPress may not know the visitor is already on HTTPS. This tells it:",
      { code: "if ( isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https' ) {\n  $_SERVER['HTTPS'] = 'on';\n}", label: "wp-config.php, above the stop editing line" },
      "Then plugins. An SSL plugin, a redirect plugin and an SEO plugin can each force HTTPS. You want just one of them doing it. Or none, if your host already does. Loop began right after changing host? Old redirect rules came along with the files, so go through [the moving steps](/guides/move-website-no-downtime) again.",
    ] },
    { h: "One clean rule for Apache or nginx", body: [
      "Delete the other redirect rules and keep a single one. For Apache:",
      { code: "RewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteCond %{HTTP:X-Forwarded-Proto} !https\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]", label: ".htaccess" },
      "For nginx, redirect only in the port 80 block, never inside the 443 one:",
      { code: "server {\n  listen 80;\n  server_name example.com www.example.com;\n  return 301 https://example.com$request_uri;\n}", label: "nginx" },
      { tip: "Browsers remember a 301 for long. While you're testing use 302, or a private window, otherwise you'll fix it and still see the loop. This wastes so many hours." },
    ] },
  ],
  faq: [
    ["Is it bad for SEO?", "While it loops, Google can't read the page at all. Fix it in a day or two and rankings normally come back by themselves."],
    ["Why only in Safari or only on iPhone?", "Mostly an old cookie or a remembered redirect on that device. If a private tab works, clear the website data."],
    ["How many redirects is too many?", "Chrome gives up after about 20. For speed keep it to one hop. The old `http://www` address should go straight to final one."],
  ],
  tools: ["redirects", "redirect-consistency", "https-check", "redirect-rule-generator"],
  related: ["ssl-certificate-errors", "500-internal-server-error", "connect-domain-to-hosting", "move-website-no-downtime"],
  sources: [
    { label: "Cloudflare: too many redirects", url: "https://developers.cloudflare.com/ssl/troubleshooting/too-many-redirects/" },
    { label: "Cloudflare: Flexible mode", url: "https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/flexible/" },
    { label: "WordPress: site address in wp-config", url: "https://developer.wordpress.org/advanced-administration/wordpress/wp-config/" },
    { label: "MDN: redirections in HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections" },
  ],
};
export default guide;
