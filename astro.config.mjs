import { defineConfig } from "astro/config";

// Served from GitHub Pages at patrickndizeye.github.io/patrick
export default defineConfig({
  site: "https://patrickndizeye.github.io",
  base: "/patrick",
  trailingSlash: "ignore",
});
