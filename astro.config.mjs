import { defineConfig } from "astro/config";

const site = process.env.SITE_URL ?? "https://theunreliable.engineer";
const base = process.env.BASE_PATH;

export default defineConfig({
  build: {
    inlineStylesheets: "always",
  },
  devToolbar: {
    enabled: false,
  },
  output: "static",
  trailingSlash: "always",
  ...(site ? { site } : {}),
  ...(base ? { base } : {}),
});
