import type { Guide } from "../types";
const guide: Guide = {
  id: "502-bad-gateway",
  topic: "errors",
  title: "502 Bad Gateway: what it means and how to fix it",
  seoTitle: "502 Bad Gateway: Meaning, Causes and How to Fix It",
  description: "A 502 means the front server got a bad reply from the app behind it. See which cause is yours, then the exact nginx, PHP and Cloudflare fixes.",
  question: "What does 502 Bad Gateway mean and how do I fix it?",
  answer: "**502 Bad Gateway means the server you reached is working, but the app behind it gave a broken answer or none.** Visitor? Reload once, wait few minutes, nothing on your side is broken. Owner? Restart the app or PHP first, because a crashed process is the usual reason. Then read the web server's error log, it names the real cause in one line.",
  tags: "502 bad gateway nginx error 502 badgateway bad getway cloudflare 502 php-fpm upstream proxy error meaning in hindi",
  updated: "2026-12-24",
  sections: [
    { h: "What is happening behind the page", body: [
      "Most sites have two servers in a row. A front one (nginx, Apache or Cloudflare) takes the visitor. A second one, like PHP or your Node app, makes the page. The front one is the gateway. When the second gives rubbish or simply doesn't pick up, the gateway has nothing to show, so it says 502.",
      "So the message is a bit unfair to the gateway. It's only the messenger.",
      { table: { head: ["Code", "What the front server is saying", "Look here first"], rows: [
        ["502", "The app gave me an invalid answer", "Is the app running at all?"],
        ["503", "I'm overloaded or in maintenance", "CPU, memory and plan limits"],
        ["504", "The app didn't answer in time", "Slow queries, slow outside APIs"],
        ["500", "The app itself broke", "[The app's own error log](/guides/500-internal-server-error)"],
      ] } },
    ] },
    { h: "If you are just visiting the site", body: [
      "Reload the page. Still there? Check if it's down for everybody or only you, then come back after some time. Clearing cookies and reinstalling the browser is what many pages tell you, and for a real 502 it mostly does nothing.",
      { tool: "website-down", why: "If it says the site is down from outside too, the problem is theirs and you can stop trying things." },
    ] },
    { h: "Read the log before you change anything", body: [
      "This is the step people skip. On a server with nginx, run this and then load the broken page once:",
      { code: "sudo tail -n 30 /var/log/nginx/error.log", label: "Terminal" },
      { table: { head: ["What the log says", "What it means", "What to do"], rows: [
        ["`connect() failed (111: Connection refused)`", "Nothing is listening on that port", "Start the app, or correct the port"],
        ["`No such file or directory` with a `.sock` path", "PHP socket path is wrong, often after a PHP upgrade", "Point nginx to the new socket"],
        ["`Permission denied` with a `.sock` path", "nginx is not allowed to open the socket", "Fix the socket's owner and group"],
        ["`upstream prematurely closed connection`", "App crashed in the middle of the reply", "Read the app log, check memory"],
        ["`upstream sent too big header`", "Cookies or headers bigger than the buffer", "Raise the buffer size"],
      ] } },
    ] },
    { h: "Fix it on your own server", body: [
      { steps: [
        "See if the app is alive. For PHP: `systemctl status php8.3-fpm` (put your own version). For Node, check the service or `pm2 status`.",
        "Restart it: `sudo systemctl restart php8.3-fpm`. If the site is back, good, but still find why it died.",
        "Check memory with `free -h`, and `dmesg | grep -i oom`. If Linux killed the process for memory, restarting only buys some time.",
        "Compare the port in nginx's `proxy_pass` with the port your app really uses: `ss -ltnp` shows it.",
        "Test the config with `sudo nginx -t`, then `sudo systemctl reload nginx`.",
      ] },
      { warn: "Always run `nginx -t` before a reload or restart. A restart with a broken config takes down every site on that server, not only this one." },
      "For the too big header error, these lines go in the PHP location block:",
      { code: "fastcgi_buffers 16 16k;\nfastcgi_buffer_size 32k;", label: "nginx, inside location ~ \\.php$" },
      "Raising timeouts is the popular advice, but it belongs to 504 more than 502. nginx waits 60 seconds by default between two reads. If your page needs more than that, the page is the problem.",
    ] },
    { h: "Fix it on shared hosting", body: [
      "You can't restart PHP there. What you can do is this, in order:",
      { steps: [
        "Undo the last thing (same trick works for a [500 error](/guides/500-internal-server-error)). New plugin, new theme, PHP version changed yesterday? Put it back.",
        "WordPress site: rename the `wp-content/plugins` folder in file manager. If the site returns, one plugin is guilty. Rename it back and switch them on one by one.",
        "Look at resource usage in your hosting panel. A small plan at its limit throws 502 and 503 both.",
        "Nothing changed and usage is normal? Then it's the host's server. Send them the exact time and the page URL.",
      ] },
      "If you are hitting limits every week, read [what unlimited plans really allow](/guides/unlimited-hosting-limits) before you pay for upgrade.",
    ] },
    { h: "When the 502 page has Cloudflare's name on it", body: [
      "Cloudflare can show the error for you even when your own server made it. An error page with Cloudflare branding and a 520 to 526 number is different: 521 means your server refused the connection, 522 means it timed out. For 522 Cloudflare's own docs name one most common cause, which is a firewall on your server blocking Cloudflare's IP addresses. 525 and 526 are about the [SSL certificate](/guides/ssl-certificate-errors) on your server.",
      "Quick way to know: set the DNS record to DNS only for a minute and load the site directly. Same error means your server. Error gone means the part between them.",
    ] },
  ],
  faq: [
    ["Is 502 Bad Gateway a virus?", "No. It's a message between two servers. Your phone or laptop is not infected by it."],
    ["Will a 502 hurt my Google ranking?", "A short one, no. If Google keeps getting server errors for days it slows its crawling, and pages can drop out after long time. Fix it the same day and you're fine."],
    ["How long does a 502 last?", "If a process crashed and restarts itself, under a minute. If nobody is watching the server, until someone restarts it. There is no fixed time."],
  ],
  tools: ["website-down", "status-code", "error-explainer", "response-time"],
  related: ["500-internal-server-error", "error-establishing-database-connection", "unlimited-hosting-limits", "choose-a-vps"],
  sources: [
    { label: "MDN: 502 Bad Gateway", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/502" },
    { label: "MDN: 504 Gateway Timeout", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/504" },
    { label: "nginx: proxy module, timeouts", url: "https://nginx.org/en/docs/http/ngx_http_proxy_module.html" },
    { label: "Cloudflare: error 522", url: "https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-522/" },
  ],
};
export default guide;
