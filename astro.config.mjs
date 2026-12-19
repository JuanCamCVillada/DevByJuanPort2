import node from "@astrojs/node";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  // the panel already checks the origin (Hono csrf), so Astro's own check is off
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
  server: { port: 3000 },
  vite: { ssr: { external: ["bun:sqlite"] }, build: { rollupOptions: { external: [/^bun:/] } } },
});
