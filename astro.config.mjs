import { defineConfig } from "astro/config";

// Static site for Firebase Hosting; data lives in Firestore and the browser talks to it directly.
export default defineConfig({
  site: "https://juanvillada.dev",
  devToolbar: { enabled: false },
  server: { port: 3000 },
});
