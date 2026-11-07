import { defineConfig, devices } from '@playwright/test';

// Smoke e2e (PELAN P2b, PRD H4). Runs against `vite preview` of a fresh build, or against a deployed copy when
// E2E_URL is set (deploy/deploy.sh passes the staging URL from ~/ops; it is never written into the repo).
// The port is configurable so parallel sessions on the shared host do not collide.
const port = Number(process.env.E2E_PORT ?? 4391);
const sasaran = process.env.E2E_URL;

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
  projects: [
    { name: 'webkit-iphone13', use: { ...devices['iPhone 13'] } },
    {
      name: 'chromium-desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        // A cloud session has one preinstalled Chromium of another build; the host leaves this unset and uses Playwright's own.
        ...(process.env.E2E_CHROMIUM ? { launchOptions: { executablePath: process.env.E2E_CHROMIUM } } : {}),
      },
    },
  ],
});
