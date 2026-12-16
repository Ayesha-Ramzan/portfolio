import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3210";

export default defineConfig({
  testDir: "./tests/http",
  workers: 2,
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: {
    command: "npm run build && npm run start -- --hostname 127.0.0.1 --port 3210",
    url: baseURL,
    timeout: 180_000,
    stdout: "pipe",
    env: { GEMINI_API_KEY: "", RESEND_API_KEY: "", CONTACT_FROM_EMAIL: "", NEXT_TELEMETRY_DISABLED: "1" },
  },
});
