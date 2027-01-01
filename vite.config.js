import { responsiveImages } from "./scripts/images.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { pages } from "./scripts/pages.mjs";

export default defineConfig({
  plugins: [
    react(),
    responsiveImages(),
    {
      name: "voyageon-arrival",
      transformIndexHtml(html) {
        const arrival = readFileSync(new URL("./src/tide-arrival.html", import.meta.url), "utf8");
        return html.replace("</head>", `  <link rel="preload" href="/fonts/forum-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
</head>`).replace(/<body\b[^>]*>/i, tag => tag + arrival);
      },
    },
  ],
  build: {
    assetsDir: "static",
    rollupOptions: { input: pages },
  },
});
