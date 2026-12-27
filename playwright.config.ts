import { defineConfig, devices } from "@playwright/test";

/* `npm test`: builds the site and tests it in real browsers. Needs the two local containers (weforward-db, weforward-files);
   uses its own database and bucket, emptied before every run. */
export const PORT = 3100, STATE = "test-results/admin.json";
export const ENV = {
  DATABASE_URL: "postgres://postgres:local@127.0.0.1:5433/weforward_test", BETTER_AUTH_SECRET: "only-for-tests-only-for-tests-only-for", BETTER_AUTH_URL: `http://localhost:${PORT}`,
  S3_ENDPOINT: "http://127.0.0.1:9100", S3_BUCKET: "files-test", S3_ACCESS_KEY_ID: "local", S3_SECRET_ACCESS_KEY: "local-secret", S3_PATH_STYLE: "1",
  RESEND_API_KEY: "test-key", RESEND_URL: "http://localhost:3101/emails", MAIL_FROM: "WEFORWARD <site@example.com>", HOUSEKEEPING_MS: "1000",
};
export default defineConfig({
  testDir: "tests", timeout: 40_000, workers: 4, reporter: "list", forbidOnly: true,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  // the database is prepared before the server starts
  webServer: [{ command: "node tests/fake-resend.mjs", url: "http://localhost:3101/sent" }, { command: `node tests/prepare.mjs && npm run start -- --port ${PORT}`, url: `http://localhost:${PORT}/robots.txt`, env: ENV, reuseExistingServer: false }],
  projects: [
    { name: "login", testMatch: "login.setup.ts" },
    { name: "chromium", use: { ...devices["Desktop Chrome"], storageState: STATE }, dependencies: ["login"] },
    { name: "iphone", testMatch: ["public.spec.ts", "forms-public.spec.ts"], use: { ...devices["iPhone 15"], storageState: STATE }, dependencies: ["login"] },
  ],
});
