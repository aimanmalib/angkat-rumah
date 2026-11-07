import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

// PRD H4 (P6): one full play-through per engine with no console error at any point: touch swipe on the board, pause,
// mute, language, fullscreen where the browser has it, letterboxed 16:9 canvas inside the board, no horizontal scroll,
// and the AudioContext running after the first gesture (H7). Keyboard play of every level is in level.spec.ts.
const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8')) as Record<string, string>;
const ms = JSON.parse(readFileSync(new URL('../src/i18n/ms.json', import.meta.url), 'utf8')) as Record<string, string>;
const KANAN_L1 = 4;

function kumpulRalat(page: Page): string[] {
  const ralat: string[] = [];
  page.on('console', (m) => m.type() === 'error' && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  return ralat;
}

/** A finger swipe on the canvas: real pointer events from the middle of the board towards the right. */
async function swipeKanan(page: Page): Promise<void> {
  const r = await page.locator('#kanvas').boundingBox();
  if (!r) throw new Error('tiada kanvas');
  const x = r.x + r.width / 2;
  const y = r.y + r.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y, { steps: 4 });
  await page.mouse.move(x + 80, y, { steps: 4 });
  await page.mouse.up();
}

async function tiadaTatalMendatar(page: Page): Promise<void> {
  const h = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  expect(h.s).toBeLessThanOrEqual(h.c);
}

test('H4: sentuhan, jeda, senyap, bahasa, skrin penuh, letterbox, tiada ralat konsol', async ({ page }) => {
  const ralat = kumpulRalat(page);
  await page.goto('./');
  await expect(page.locator('#b-main')).toHaveText(en['tajuk.main']!);
  await tiadaTatalMendatar(page);
  // Language on the title screen switches every label, and back.
  await page.locator('[data-bahasa="ms"]').click();
  await expect(page.locator('#b-main')).toHaveText(ms['tajuk.main']!);
  await page.locator('[data-bahasa="en"]').click();
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-audio', 'running');

  // Letterbox: the canvas keeps 16:9 and sits inside the board.
  const [kanvas, papan] = await Promise.all([page.locator('#kanvas').boundingBox(), page.locator('#papan').boundingBox()]);
  expect(kanvas && papan).toBeTruthy();
  expect(Math.abs(kanvas!.width / kanvas!.height - 16 / 9)).toBeLessThan(0.02);
  expect(kanvas!.width).toBeLessThanOrEqual(papan!.width + 1);
  expect(kanvas!.height).toBeLessThanOrEqual(papan!.height + 1);

  // Swipe moves the house one tile; the step counter shows it.
  await swipeKanan(page);
  await expect(page.locator('#hud-langkah')).toContainText('1');

  // Pause, mute (announced), back to play.
  await page.locator('#b-jeda').click();
  await expect(page.locator('#lapisan')).toBeVisible();
  await page.keyboard.press('m');
  await expect(page.locator('#status')).toHaveText(en['status.senyap']!);
  await page.keyboard.press('m');
  await expect(page.locator('#status')).toHaveText(en['status.bunyi']!);

  // Fullscreen from settings where the browser offers it (desktop); iPhone Safari has no API and shows no toggle.
  await page.locator('#lapisan-butang button', { hasText: en['jeda.tetapan'] }).click();
  const adaSkrinPenuh = await page.evaluate(() => document.fullscreenEnabled);
  if (adaSkrinPenuh) {
    await page.locator('#lapisan-butang button', { hasText: en['tetapan.skrin_penuh'] }).click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true);
    await page.evaluate(() => document.exitFullscreen());
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
  }
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.locator('#lapisan')).toBeHidden();

  // Finish level 1 with swipes; the win plays its animation without errors.
  for (let i = 1; i < KANAN_L1; i++) await swipeKanan(page);
  await expect(page.locator('#lapisan')).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(1500);
  await tiadaTatalMendatar(page);
  expect(ralat).toEqual([]);
});

test('kurangkan gerakan: kad menang muncul serta-merta, tanpa tunda animasi', async ({ page }) => {
  const ralat = kumpulRalat(page);
  await page.addInitScript(() => localStorage.setItem('angkat-rumah', JSON.stringify({ versi: 1, selesai: {}, dilangkau: [], kurangGerak: true })));
  await page.goto('./');
  // Keys only count once the game has loaded its config and labelled the title (a loaded host takes a while).
  await expect(page.locator('#b-main')).not.toBeEmpty();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pilih')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hud')).toBeVisible();
  for (let i = 0; i < KANAN_L1; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('#lapisan')).toHaveClass('menang');
  expect(await page.locator('#lapisan').evaluate((el) => getComputedStyle(el).getPropertyValue('--tunda').trim())).toBe('0ms');
  await expect.poll(() => page.locator('#lapisan-kad').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  expect(ralat).toEqual([]);
});

/** The win card must not cover the hint line where the hint is still showing (reviewer: desktop 1440 × 900 cut the L1 hint). */
async function kadTidakTindihPetunjuk(page: Page): Promise<void> {
  await expect(page.locator('#lapisan')).toHaveClass('menang');
  await expect.poll(() => page.locator('#lapisan-kad').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  const tindih = await page.evaluate(() => {
    const p = document.querySelector('#petunjuk') as HTMLElement;
    const k = (document.querySelector('#lapisan-kad') as HTMLElement).getBoundingClientRect();
    const r = p.getBoundingClientRect();
    if (getComputedStyle(p).visibility === 'hidden' || r.width === 0 || r.height === 0 || !p.textContent?.trim()) return false;
    return k.left < r.right && r.left < k.right && k.top < r.bottom && r.top < k.bottom;
  });
  expect(tindih).toBe(false);
}

async function menangL1(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('angkat-rumah', JSON.stringify({ versi: 1, selesai: {}, dilangkau: [], kurangGerak: true })));
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pilih')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#petunjuk')).not.toBeEmpty();
  for (let i = 0; i < KANAN_L1; i++) await page.keyboard.press('ArrowRight');
}

test('kad menang tidak menindih petunjuk (saiz peranti projek)', async ({ page }) => {
  await menangL1(page);
  await kadTidakTindihPetunjuk(page);
});

test.describe('desktop 1440 × 900', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('kad menang tidak menindih petunjuk', async ({ page }, info) => {
    await menangL1(page);
    await kadTidakTindihPetunjuk(page);
    // Evidence for the look review ($AUTOPILOT_BUKTI_DIR on the host, else test-results/h4).
    const folder = process.env.AUTOPILOT_BUKTI_DIR ?? 'test-results/h4';
    await page.screenshot({ path: `${folder}/menang-1440-${info.project.name}.png` });
  });
});
