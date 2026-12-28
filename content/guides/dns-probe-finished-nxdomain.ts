import type { Guide } from "../types";
const guide: Guide = {
  id: "dns-probe-finished-nxdomain",
  topic: "errors",
  title: "DNS_PROBE_FINISHED_NXDOMAIN: what it means and the fix",
  seoTitle: "DNS_PROBE_FINISHED_NXDOMAIN: How to Fix It",
  description: "Your browser asked for the address of a site and was told it doesn't exist. Fixes for Chrome, Android and Windows, and for the owner of the domain.",
  question: "How do I fix DNS_PROBE_FINISHED_NXDOMAIN?",
  answer: "**DNS_PROBE_FINISHED_NXDOMAIN means your browser looked up the site's name and was told no such name exists.** Check the spelling first. Then open it on mobile data. If it works there, your device or Wi-Fi has a bad DNS answer: flush it or switch to 1.1.1.1 or 8.8.8.8. If it fails everywhere, the domain has expired or its DNS is wrong, only the owner can repair that.",
  tags: "dns_probe_finished_nxdomain dns probe finished nxdomain android chrome this site can't be reached nx domain server ip address could not be found",
  updated: "2026-12-24",
  sections: [
    { h: "NXDOMAIN in plain words", body: [
      "DNS is the phone book of internet. You type a name, it gives back a number. NXDOMAIN is short for non-existent domain: the phone book was opened, it answered, and the name is not in it.",
      "So this is not a slow connection, and not the website's server being down. The browser never got that far.",
    ] },
    { h: "Is it only you? One minute test", body: [
      { steps: [
        "Read the address again. `.con` instead of `.com` causes a lot of these.",
        "Turn off Wi-Fi on your phone and open the site with mobile data.",
        "Look the domain up from outside with the tool below.",
      ] },
      { tool: "dns-lookup", why: "If an A record comes back, the domain is fine and the trouble is on your device or network. If nothing comes back, it's the domain." },
    ] },
    { h: "Fix it on your phone or computer", body: [
      { h3: "Chrome, any device" },
      "Type `chrome://net-internals/#dns` in the address bar and press Clear host cache. Then restart Chrome.",
      { h3: "Windows" },
      { code: "ipconfig /flushdns", label: "Command Prompt" },
      { h3: "Mac" },
      { code: "sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder", label: "Terminal" },
      { h3: "Android" },
      "Settings, Network and internet, Private DNS. If some provider name is written there which doesn't work any more, nothing will open. Set it to Automatic, or type `one.one.one.one`. Menu names differ a bit between phones.",
      { h3: "iPhone" },
      "Turn on aeroplane mode for few seconds and turn it off. Still failing: Settings, Wi-Fi, the (i) next to your network, Configure DNS, Manual, and add `1.1.1.1`.",
      "VPN or ad blocker running? Switch it off once and try. They answer DNS themselves, so they can also say a name doesn't exist.",
    ] },
    { h: "Fix it when the domain is yours", body: [
      "Go down this table from top. Don't skip the first row, even if you're sure.",
      { table: { head: ["Check", "How it looks when it's the problem", "Fix"], rows: [
        ["Has the domain expired?", "WHOIS shows a past date or a hold status", "[Renew it today](/guides/domain-renewal-cost), the late fee grows"],
        ["Is the owner's email verified?", "New domain, status says `clientHold`", "Click the link in your registrar's email"],
        ["Are the nameservers right?", "They point to a host you left", "Set the ones your current DNS uses"],
        ["Is there an A record?", "Name found, no address for `@` or `www`", "Add it. See [connecting a domain](/guides/connect-domain-to-hosting)"],
        ["Is DNSSEC left on?", "Works on some networks, fails on others", "Remove the old DS record at the registrar"],
      ] } },
      "DNSSEC one catches careful people. Cloudflare's setup docs warn that changing nameservers while DNSSEC is active can make your domain unreachable. Turn it off at the registrar first, move, then turn it on again.",
      "Only `www` fails, or only the version without it? Then you have one record and need two.",
    ] },
    { h: "How long you have to wait after fixing", body: [
      "It depends on the old record's TTL, the number of seconds other networks are allowed to remember an answer. Cloudflare's proxied records use 300 seconds, so five minutes. If yours was set to 86400, it can be a full day for some people.",
      "Annoying part: \"this name doesn't exist\" also gets remembered for a while. If you opened the site before adding the record, flush your DNS or you'll keep seeing the old no.",
    ] },
  ],
  faq: [
    ["Is DNS_PROBE_FINISHED_NXDOMAIN dangerous?", "No. It's a failed lookup, nothing was downloaded. Just be careful the misspelled address isn't someone's copy of a bank site."],
    ["Why does the site open on mobile data but not on Wi-Fi?", "Your router or internet provider has an old or blocked answer. Change DNS in the router to 1.1.1.1 and it's fixed for each device in the house."],
    ["Does it mean the website is deleted?", "Not by itself. The files can be sitting safely on the server while the name is not pointing to it. If a page does open and says suspended, that's [the hosting account](/guides/hosting-account-suspended), not DNS."],
  ],
  tools: ["dns-lookup", "whois", "domain-expiry", "dns-propagation", "ns-check"],
  related: ["connect-domain-to-hosting", "domain-renewal-cost", "ssl-certificate-errors", "transfer-domain"],
  sources: [
    { label: "Cloudflare: change your nameservers and DNSSEC warning", url: "https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/" },
    { label: "Cloudflare: time to live", url: "https://developers.cloudflare.com/dns/manage-dns-records/reference/ttl/" },
    { label: "ICANN: domain renewal and expiry questions", url: "https://www.icann.org/resources/pages/domain-name-renewal-expiration-faqs-2018-12-07-en" },
  ],
};
export default guide;
