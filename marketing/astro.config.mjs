import { defineConfig } from "astro/config";

// Everything is prerendered to static HTML in dist/, which Cloudflare serves directly.
export default defineConfig({
  site: "https://natter.talk",
  trailingSlash: "never",
  // /404.html rather than /404/index.html, and assets/ rather than Astro's telltale _astro/.
  build: { format: "file", assets: "assets" },
  devToolbar: { enabled: false },
});
