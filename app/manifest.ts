import type { MetadataRoute } from "next";
import { brand } from "@/lib/data";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand, short_name: brand, description: "Free domain, server, email and website tools, and hosting compared.",
    start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#6a1b52",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
