import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:4308",
    trace: "retain-on-failure",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  },
  projects: ["chromium", "firefox", "webkit"].map(browserName => ({ name: browserName, use: { browserName } })),
  workers: 2,
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4308 --strictPort",
    url: "http://127.0.0.1:4308",
  },
});
