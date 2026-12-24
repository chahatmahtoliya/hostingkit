# Provider logos

The logos are trademarks of their owners and are used here only to identify them.

One file per provider in `public/media/providers/<id>/logo.*`, shown by
`components/ProviderLogo.tsx`. Files are as published by the source: not
recoloured, redrawn or stretched. Downloaded on
2026-12-24 unless a row says otherwise.

`npm run scrape` picks logos by guesswork and can overwrite these files or their
paths in the JSON records. Restore them from this list after a new run, and keep
the file extensions in `ProviderLogo.tsx` in step.

## From the brand's own website

| Provider | File | Source |
| --- | --- | --- |
| Hostinger | `logo.svg` | https://www.hostinger.com/favicon.svg |
| DreamHost | `logo.svg` | https://www.dreamhost.com/icon.svg |
| Kinsta | `logo.png` | https://kinsta.com/wp-content/uploads/2024/09/cropped-Kinsta-black-favicon-1-192x192.png |
| WP Engine | `logo.png` | https://wpengine.com/assets/manifest/favicon-192x192.png |
| DigitalOcean | `logo.svg` | https://www.digitalocean.com/_do-www-marketing/78f64190/_next/static/media/favicon.91372345.svg |
| Akamai Cloud (Linode) | `logo.png` | https://assets.linode.com/icons/android-chrome-192x192.png |
| Hetzner | `logo.png` | https://www.hetzner.com/_resources/themes/hetzner/images/favicons/android-icon-192x192.png |
| OVHcloud | `logo.svg` | https://www.ovhcloud.com/icon.svg |
| Contabo | `logo.png` | https://cdn.contabo.com/android-chrome-192x192.png |
| E2E Networks | `logo.png` | https://www.e2enetworks.com/e2e-cloud-logo.png (the site's own 256px wide copy) |
| Amazon Web Services | `logo.png` | https://a0.awsstatic.com/libra-css/images/site/touch-icon-ipad-144-smile.png |
| Google Cloud | `logo.png` | https://www.gstatic.com/cgc/super_cloud_gradient.png |
| Vercel | `logo.png` | https://assets.vercel.com/image/upload/q_auto/front/favicon/vercel/apple-touch-icon-180x180.png |
| Netlify | `logo.svg` | https://www.netlify.com/favicon/v2/icon.svg |
| GitHub Pages | `logo.svg` | https://github.githubassets.com/favicons/favicon.svg (the GitHub mark; the Pages wordmark is white only) |
| Render | `logo.svg` | https://render.com/icon.svg |
| Porkbun | `logo.png` | https://porkbun.com/images/favicons/android-icon-192x192.png |

| Cloudflare | `logo.png` | https://www.cloudflare.com/favicon.ico (a PNG file served under an .ico name) |
| SiteGround | `logo.png` | https://www.siteground.com, saved by the scraper on 2026-12-09, exact file URL not recorded |
| HostGator | `logo.ico` | https://www.hostgator.com, saved by the scraper on 2026-12-09, exact file URL not recorded. 48px, the largest size in the file |

## From a fallback source

These brands' sites refuse automated downloads, or, for Azure, offer only the
Microsoft logo as an icon.

| Provider | File | Source |
| --- | --- | --- |
| Bluehost | `logo.svg` | https://upload.wikimedia.org/wikipedia/commons/5/50/Bluehost_logo.svg (the brand now uses a brighter blue) |
| Equinix | `logo.svg` | https://upload.wikimedia.org/wikipedia/commons/f/f7/Equinix_logo.svg |
| Microsoft Azure | `logo.svg` | https://upload.wikimedia.org/wikipedia/commons/f/fa/Microsoft_Azure.svg |
| Vultr | `logo.svg` | https://cdn.simpleicons.org/vultr |
| Namecheap | `logo.svg` | https://cdn.simpleicons.org/namecheap |
| GoDaddy | `logo.svg` | https://cdn.simpleicons.org/godaddy |
