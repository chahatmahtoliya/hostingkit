import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The default corner covers a sidebar button in development.
  devIndicators: { position: "bottom-right" },
  // Without this, "next dev" blocks 127.0.0.1 and pages opened there never become interactive.
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: { root: __dirname },
  async redirects() {
    return [
      // One address for the whole site, without www. Moving http to https is left to Cloudflare's "Always Use HTTPS":
      // a rule here answered with an http address in local tests, which would be a loop.
      { source: "/:path*", has: [{ type: "host", value: "www.hostingkit.site" }], destination: "https://hostingkit.site/:path*", permanent: true },
      { source: "/tools/renewal-cost-calculator", destination: "/tools/hosting-true-cost", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
    ] }];
  },
};

export default nextConfig;

// Cloudflare bindings in "next dev" start a second runtime, which costs a lot of memory.
// Only the screenshot tool needs them: set CF_DEV=1 to turn them on, or use "npm run preview".
if (process.env.NODE_ENV === "development" && process.env.CF_DEV === "1") initOpenNextCloudflareForDev();
