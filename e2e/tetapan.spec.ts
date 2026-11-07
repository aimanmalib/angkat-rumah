import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const folder = process.env.AUTOPILOT_BUKTI_DIR ?? 'test-results/tetapan';

// PRD §3.2 settings: from the pause menu; sound, language and reduced motion toggle and show their state; the card
// fits at 320 px without horizontal scroll; every toggle is at least a 44 px target (config `sentuhan`).
const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8')) as Record<string, string>;
const ms = JSON.parse(readFileSync(new URL('../src/i18n/ms.json', import.meta.url), 'utf8')) as Record<string, string>;

async function bukaTetapan(page: Page): Promise<void> {
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await expect(page.locator('#tajuk')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#pilih')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('#lapisan-butang button', { hasText: en['jeda.tetapan'] }).click();
  await expect(page.locator('#lapisan')).toHaveClass('tetapan');
}

test('tetapan: bunyi, bahasa dan kurangkan gerakan bertukar dan kembali ke jeda', async ({ page }) => {
  const ralat: string[] = [];
  page.on('pageerror', (e) => ralat.push(e.message));
  await bukaTetapan(page);
  mkdirSync(folder, { recursive: true });
  await page.screenshot({ path: join(folder, `p5-tetapan-${test.info().project.name}.png`), caret: 'initial' });
  const butang = page.locator('#lapisan-butang button');
  await expect(butang.first()).toHaveText(en['tetapan.bunyi_hidup']!);
  await expect(butang.first()).toHaveAttribute('aria-pressed', 'true');
  await butang.first().click();
  await expect(butang.first()).toHaveText(en['tetapan.bunyi_mati']!);
  await expect(butang.first()).toHaveAttribute('aria-pressed', 'false');
  await expect(butang.first()).toBeFocused();

  const gerak = butang.filter({ hasText: en['tetapan.gerak_kurang'] });
  await expect(gerak).toHaveAttribute('aria-pressed', 'false');
  await gerak.click();
  await expect(gerak).toHaveAttribute('aria-pressed', 'true');

  await butang.filter({ hasText: en['bahasa.ms_nama'] }).click();
  await expect(page.locator('#lapisan-tajuk')).toHaveText(ms['tetapan.tajuk']!);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
  await expect(butang.filter({ hasText: ms['bahasa.ms_nama'] })).toHaveAttribute('aria-pressed', 'true');

  const simpanan = await page.evaluate(() => JSON.parse(localStorage.getItem('angkat-rumah') ?? '{}') as Record<string, unknown>);
  expect(simpanan).toMatchObject({ senyap: true, kurangGerak: true, bahasa: 'ms' });

  await butang.filter({ hasText: ms['tetapan.kembali'] }).click();
  await expect(page.locator('#lapisan-tajuk')).toHaveText(ms['jeda.tajuk']!);
  await page.keyboard.press('Escape');
  await expect(page.locator('#lapisan')).toBeHidden();
  expect(ralat).toEqual([]);
});

test('tetapan muat pada 320 px: tiada tatal mendatar, sasaran 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await bukaTetapan(page);
  mkdirSync(folder, { recursive: true });
  await page.screenshot({ path: join(folder, `p5-tetapan-320-${test.info().project.name}.png`), caret: 'initial' });
  const halaman = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  expect(halaman.s).toBeLessThanOrEqual(halaman.c);
  const kad = await page.locator('#lapisan-kad').boundingBox();
  expect(kad!.x).toBeGreaterThanOrEqual(0);
  expect(kad!.x + kad!.width).toBeLessThanOrEqual(320);
  for (const b of await page.locator('#lapisan-butang button').all()) {
    const kotak = await b.boundingBox();
    expect(kotak!.height).toBeGreaterThanOrEqual(44);
    expect(kotak!.width).toBeGreaterThanOrEqual(44);
  }
});
