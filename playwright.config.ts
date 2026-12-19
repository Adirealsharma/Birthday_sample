import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  expect: { timeout: 10000 },
  webServer: {
    command: "npm run preview -- --port 5188 --strictPort --host 127.0.0.1",
    url: "http://127.0.0.1:5188",
    timeout: 60000,
  },
  use: {
    baseURL: "http://127.0.0.1:5188",
    channel: "chromium",
    screenshot: "only-on-failure",
  },
});
