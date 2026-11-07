import { defineConfig, devices } from '@playwright/test';

// Smoke e2e (PELAN P2b, PRD H4). Runs against `vite preview` of a fresh build, or against a deployed copy when
// E2E_URL is set (deploy/deploy.sh passes the staging URL from ~/ops; it is never written into the repo).
// The port is configurable so parallel sessions on the shared host do not collide.
const port = Number(process.env.E2E_PORT ?? 4391);
const sasaran = process.env.E2E_URL;

const chromium = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1440, height: 900 },
  // A cloud session has one preinstalled Chromium of another build; the host leaves this unset and uses Playwright's own.
  ...(process.env.E2E_CHROMIUM ? { launchOptions: { executablePath: process.env.E2E_CHROMIUM } } : {}),
};

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'line' : 'dot',
  use: { baseURL: sasaran ?? `http://127.0.0.1:${port}/`, trace: 'off' },
  webServer: sasaran
    ? undefined
    : {
        command: `pnpm -s build && pnpm -s exec vite preview --host 127.0.0.1 --port ${port} --strictPort`,
        url: `http://127.0.0.1:${port}/`,
        reuseExistingServer: false,
        timeout: 120_000,
      },
  // Performance specs (prestasi) run last and one engine at a time, so frame and load timings are not shared with the
  // rest of the suite running in parallel workers (D-36).
  projects: [
    { name: 'webkit-iphone13', testIgnore: /prestasi/, use: { ...devices['iPhone 13'] } },
    { name: 'chromium-desktop', testIgnore: /prestasi/, use: chromium },
    {
      name: 'prestasi-webkit-iphone13',
      testMatch: /prestasi/,
      dependencies: ['webkit-iphone13', 'chromium-desktop'],
      use: { ...devices['iPhone 13'] },
    },
    { name: 'prestasi-chromium-desktop', testMatch: /prestasi/, dependencies: ['prestasi-webkit-iphone13'], use: chromium },
  ],
});
