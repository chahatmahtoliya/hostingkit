// A provider's own logo in a fixed box. Sources and dates are in data/providers/LOGOS.md.
const files: Record<string, string> = {
  hostinger: "svg", bluehost: "svg", siteground: "png", dreamhost: "svg", hostgator: "ico", kinsta: "png", wpengine: "png",
  digitalocean: "svg", linode: "png", vultr: "svg", hetzner: "png", ovhcloud: "svg", contabo: "png", e2e: "png",
  aws: "png", gcp: "png", azure: "svg", equinix: "svg", cloudflare: "png", vercel: "png", netlify: "svg",
  "github-pages": "svg", render: "svg", namecheap: "svg", godaddy: "svg", porkbun: "png",
};

/** Decorative: always write the provider's name beside it. Without a logo file it shows the first letter. */
export default function ProviderLogo({ id, name }: { id: string; name: string }) {
  return (
    <span className="p-logo" aria-hidden="true">
      {files[id] ? <img src={`/media/providers/${id}/logo.${files[id]}`} alt="" width="54" height="30" loading="lazy" decoding="async" /> : name[0]}
    </span>
  );
}
