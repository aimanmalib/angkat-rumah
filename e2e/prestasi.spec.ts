import { cpus, loadavg } from 'node:os';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page, type Route } from '@playwright/test';

// PRD H1 + D19 (P6): the title shows within 2 s on "Fast 3G", and the frame loop fits a 50 fps budget on the title
// (20 bearers, the busiest scene) and through the win animation (dust, set-down, gathering, lanterns, leaves).
// Fast 3G = the Chrome DevTools / Puppeteer preset: 562.5 ms latency, 180,000 B/s down. Applied with request routing so
// WebKit gets the same treatment as Chromium. Text bodies are counted gzipped, as the staging server (traefik `compress`) and
// itch send them; `vite preview` does not compress. All responses share one line (no parallel bandwidth: conservative).
const LATENSI_MS = 562.5;
const BAIT_SESAAT = 180_000;
const HAD_TAJUK_MS = 2000;
// 50 fps (D19) = 20 ms a frame. The typical frame (median) may spend at most 8 ms in script, leaving the rest for raster
// and compositing; the 95th percentile at most one 60 fps frame (16 ms), which absorbs scheduler spikes on the shared host.
const KOS_MEDIAN_MS = 8;
const KOS_P95_MS = 16;
const FPS_MIN = 50;
const UKUR_MS = 2000;

// Timings are only meaningful when the host is not saturated by other sessions (measured 7 Nov: load 50 on 16 CPUs gave
// WebKit 4.9 fps and a 2.1 s title on otherwise passing code). Above this the spec is skipped with the load recorded.
const BEBAN_MAKS = cpus().length * 1.5;

test.beforeEach(({ browserName }, info) => {
  const beban = loadavg()[0]!;
  info.annotations.push({ type: 'beban_hos', description: `${browserName} ${beban.toFixed(1)}` });
  test.skip(beban > BEBAN_MAKS, `beban hos ${beban.toFixed(1)} > ${BEBAN_MAKS}: ukuran prestasi tidak sah`);
});

async function lambat3G(page: Page): Promise<void> {
  let taliBebas = 0;
  await page.route('**/*', async (route: Route) => {
    const mula = Date.now();
    const res = await route.fetch();
    const badan = await res.body();
    const teks = /text|javascript|json|svg/.test(res.headers()['content-type'] ?? '');
    const wayar = teks ? gzipSync(badan).length : badan.length;
    const sampai = Math.max(mula + LATENSI_MS, taliBebas) + (wayar / BAIT_SESAAT) * 1000;
    taliBebas = sampai;
    await new Promise((r) => setTimeout(r, Math.max(0, sampai - Date.now())));
    await route.fulfill({ response: res, body: badan });
  });
}

/**
 * Frames per second over `UKUR_MS` counted with requestAnimationFrame, and the 95th percentile of the time the game's own
 * frame callback takes (script + canvas commands). rAF on this host is software-rasterised on a shared CPU, so it is logged;
 * the gate is the frame cost, which is what an iPhone's GPU-backed canvas leaves to the CPU (D-36).
 */
interface Ukuran {
  fps: number;
  median: number;
  p95: number;
}

async function ukur(page: Page): Promise<Ukuran> {
  return page.evaluate(
    (ms) =>
      new Promise<Ukuran>((selesai) => {
        const w = window as unknown as { __kos: number[] };
        w.__kos = [];
        let n = 0;
        let t0 = 0;
        const f = (t: number): void => {
          if (!t0) t0 = t;
          else n++;
          if (t - t0 < ms) requestAnimationFrame(f);
          else {
            const kos = [...w.__kos].sort((a, b) => a - b);
            const persentil = (p: number): number => kos[Math.floor(kos.length * p)] ?? 0;
            selesai({ fps: (n * 1000) / (t - t0), median: persentil(0.5), p95: persentil(0.95) });
          }
        };
        requestAnimationFrame(f);
      }),
    UKUR_MS,
  );
}

test('tajuk dalam 2 s pada Fast 3G', async ({ page }, info) => {
  await lambat3G(page);
  const mula = Date.now();
  await page.goto('./', { waitUntil: 'commit' });
  // Polled every animation frame: expect()'s back-off would add up to half a second to the reading.
  await page.waitForFunction(() => (document.querySelector('#b-main')?.textContent ?? '') !== '', undefined, { polling: 'raf', timeout: 10_000 });
  const ms = Date.now() - mula;
  info.annotations.push({ type: 'tajuk_fast3g_ms', description: String(ms) });
  console.log(`[${info.project.name}] tajuk Fast 3G: ${ms} ms`);
  expect(ms).toBeLessThanOrEqual(HAD_TAJUK_MS);
});

test('fps dan kos bingkai: tajuk dan animasi menang', async ({ page }, info) => {
  // Times every frame callback except the measuring one above (it is registered by page.evaluate, after the game's loop).
  await page.addInitScript(() => {
    const asal = window.requestAnimationFrame.bind(window);
    const w = window as unknown as { __kos: number[] };
    w.__kos = [];
    window.requestAnimationFrame = (f) =>
      asal((t) => {
        const m = performance.now();
        f(t);
        w.__kos.push(performance.now() - m);
      });
  });
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty();
  const tajuk = await ukur(page);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.locator('#hud')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('#lapisan')).toBeVisible();
  const menang = await ukur(page);
  const papar = (u: Ukuran): string => `${u.fps.toFixed(1)} fps, median ${u.median.toFixed(1)} ms, p95 ${u.p95.toFixed(1)} ms`;
  const teks = `tajuk ${papar(tajuk)}; menang ${papar(menang)}`;
  console.log(`[${info.project.name}] ${teks}`);
  info.annotations.push({ type: 'fps', description: teks });
  for (const u of [tajuk, menang]) {
    expect(u.median).toBeLessThanOrEqual(KOS_MEDIAN_MS);
    expect(u.p95).toBeLessThanOrEqual(KOS_P95_MS);
  }
  // Chromium's compositor keeps up on this host when the spec runs alone, so its raw rAF rate is held to D19 as well.
  if (info.project.name.includes('chromium')) {
    expect(tajuk.fps).toBeGreaterThanOrEqual(FPS_MIN);
    expect(menang.fps).toBeGreaterThanOrEqual(FPS_MIN);
  }
});
