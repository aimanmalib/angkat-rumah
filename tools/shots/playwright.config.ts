import { defineConfig, devices } from '@playwright/test';

// `pnpm shots` (PRD §8, H8): itch cover, screenshots and the 10 s GIF, rendered from a fresh build in desktop Chromium.
// Host-only tool (needs ffmpeg on PATH for the GIF); its output in docs/media/ is the only image content the repo holds.
const port = Number(process.env.SHOTS_PORT ?? 4397);

export default defineConfig({
  testDir: '.',
  testMatch: /shots\.spec\.ts/,
  timeout: 180_000,
  workers: 1,
  reporter: 'line',
  use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${port}/`, deviceScaleFactor: 1, trace: 'off' },
  webServer: {
    command: `pnpm -s build && pnpm -s exec vite preview --host 127.0.0.1 --port ${port} --strictPort`,
    cwd: '../..',
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
