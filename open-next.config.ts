import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Prerendered pages are served from static assets; nothing is revalidated at runtime.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
