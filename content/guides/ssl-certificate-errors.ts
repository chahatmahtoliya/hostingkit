import type { Guide } from "../types";
const guide: Guide = {
  id: "ssl-certificate-errors",
  topic: "errors",
  title: "Your connection is not private: SSL errors and their fixes",
  seoTitle: "Your Connection Is Not Private: SSL Error Fixes",
  description: "What each SSL error code means, how to fix it on your phone or on your website, and why free certificates now need renewing more often than before.",
  question: "How do I fix your connection is not private?",
  answer: "**\"Your connection is not private\" means the browser could not trust the site's SSL certificate.** Look at the code below the message. `CERT_DATE_INVALID` means it expired, or your device's clock is wrong. `COMMON_NAME_INVALID` means it belongs to another domain. As visitor, fix your clock and try another network. As owner, reissue the free certificate from your hosting panel.",
  tags: "your connection is not private net err_cert_date_invalid err_cert_common_name_invalid err_cert_authority_invalid err_ssl_protocol_error ssl certificate expired renew free ssl",
  updated: "2026-12-24",
  sections: [
    { h: "Match the code, then act", body: [
      { table: { head: ["Code on the page", "Meaning", "Who fixes it"], rows: [
        ["`ERR_CERT_DATE_INVALID`", "Certificate expired, or the clock on your device is wrong", "Check your clock, otherwise the owner"],
        ["`ERR_CERT_COMMON_NAME_INVALID`", "Certificate is for a different name, often www missing", "Owner"],
        ["`ERR_CERT_AUTHORITY_INVALID`", "Self-signed, or the middle certificate is not installed", "Owner. Or office and antivirus software"],
        ["`ERR_SSL_PROTOCOL_ERROR`", "Browser and server couldn't agree at all", "Owner, usually no certificate on port 443"],
        ["`ERR_SSL_VERSION_OR_CIPHER_MISMATCH`", "Very old settings, or certificate not issued yet", "Owner"],
      ] } },
    ] },
    { h: "If you are visiting somebody else's site", body: [
      { steps: [
        "Check date and time on your device. Set them to automatic. Boring, but it really is a cause.",
        "On hotel, cafe or airport Wi-Fi? Open any plain page and sign in to the network first. Google's help page lists this too.",
        "Try a private window, then another network.",
        "Still there on your own mobile data? The site's certificate is the problem. Leave it, and come back later.",
      ] },
      { warn: "Don't click through this warning on a bank, shop or login page. Someone between you and the site can read what you type." },
    ] },
    { h: "If it's your website", body: [
      { tool: "ssl-check", why: "Look at three things: the expiry date, the names covered, and if the chain is complete." },
      { h3: "Expired" },
      "In your hosting panel find SSL, or in cPanel SSL/TLS Status, and press Run AutoSSL or reissue. On your own server:",
      { code: "sudo certbot renew --dry-run\nsudo certbot renew\nsudo systemctl reload nginx", label: "Terminal" },
      "First line only tests. If it fails, its message says why. Two usual reasons are port 80 being closed, and the domain pointing at another server now.",
      { h3: "Wrong name" },
      "You have a certificate for `example.com` but people open `www.example.com`. Issue one with both names. Also happens when the domain was pointed to a server but never added in the hosting account, so the host shows its own certificate.",
      { h3: "Authority not trusted" },
      "Install the full chain file, not only your certificate. In nginx use `fullchain.pem`, not `cert.pem`. Works on your laptop but not on Android phones? It is this.",
      { h3: "Just connected the domain" },
      "The certificate can't be issued until DNS points to the right server. If the name doesn't open at all, it's [a DNS problem](/guides/dns-probe-finished-nxdomain) and not SSL. Wait for that, then press the button. See [connecting a domain](/guides/connect-domain-to-hosting).",
    ] },
    { h: "Free certificates are getting shorter", body: [
      "This part is new and many sites will get caught. Let's Encrypt certificates are valid 90 days today. From **10 February 2027** its default ones become 64 days, and from **16 February 2028** 45 days.",
      "If your host renews automatically, you do nothing. If you made your own cron job that renews every 60 days, that's too late for a 45 day certificate. Let the tool decide: run `certbot renew` twice daily, it skips the ones which are not due.",
      { tool: "ssl-expiry", why: "Check the date again a week after renewal was supposed to happen. That's how you know automation works." },
    ] },
    { h: "Do you need to buy an SSL certificate?", body: [
      "For a blog, business site or normal shop, no. A free one encrypts exactly the same way. Hostinger and GoDaddy both include free SSL in their hosting plans (as of December 2026), though read GoDaddy's cheaper Economy plan, which says free for one year.",
      "Paid makes sense when your company's policy demands a certificate with the organisation's name checked. The padlock looks no different to customers.",
    ] },
  ],
  faq: [
    ["Why does it say Not Secure when I have SSL?", "Some image or script on the page still loads by `http://`. That's called mixed content. Run the [mixed content check](/tools/mixed-content) to list them."],
    ["Can I skip the warning?", "On your own test server, yes, under Advanced. Anywhere you type a password, no."],
    ["My certificate is fine but I see redirects forever", "Different problem. It's mostly Cloudflare's Flexible mode, see [too many redirects](/guides/too-many-redirects)."],
  ],
  tools: ["ssl-check", "ssl-expiry", "mixed-content", "https-check", "caa-check"],
  related: ["too-many-redirects", "connect-domain-to-hosting", "dns-probe-finished-nxdomain", "hosting-renewal-prices"],
  hosts: ["hostinger", "godaddy"],
  sources: [
    { label: "Google Chrome: fix connection errors", url: "https://support.google.com/chrome/answer/6098869?hl=en" },
    { label: "Let's Encrypt: certificate lifetimes going to 45 days", url: "https://letsencrypt.org/2025/12/02/from-90-to-45" },
    { label: "Let's Encrypt: FAQ", url: "https://letsencrypt.org/docs/faq/" },
    { label: "Certbot: user guide", url: "https://eff-certbot.readthedocs.io/en/stable/using.html" },
    { label: "Hostinger India: web hosting plans", url: "https://www.hostinger.com/in/web-hosting" },
    { label: "GoDaddy India: web hosting plans", url: "https://www.godaddy.com/en-in/hosting/web-hosting" },
  ],
};
export default guide;
