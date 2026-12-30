import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.js",
  timeout: 15000,
  use: { baseURL: "http://127.0.0.1:5185" },
  webServer: {
    command: "npm run dev -- --port 5185 --strictPort --bypass-lock",
    url: "http://127.0.0.1:5185",
    env: { OPENAI_API_KEY: "", VITE_GOOGLE_CLIENT_ID: "test-only" },
  },
  projects: [
    { name: "desktop" },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
  ],
});
