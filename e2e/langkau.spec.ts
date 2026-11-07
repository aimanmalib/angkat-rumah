import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { bacaLevel, kunciPar } from './jalan';

const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8')) as Record<string, string>;

// P4b: the skip (PRD D7) appears after two restarts and moves on to the next level; progress survives a reload (D14);
// a replay keeps the best step count; the level select and the pause menu fit a 320 px screen.

const folder = process.env.AUTOPILOT_BUKTI_DIR ?? 'test-results/langkau';

test('Langkau selepas 2 mula semula, kemajuan kekal selepas muat semula', async ({ page }, info) => {
  mkdirSync(folder, { recursive: true });
  const ralat: string[] = [];
  page.on('console', (m) => m.type() === 'error' && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await page.locator('#b-main').click();
  await expect(page.locator('#pilih')).toBeVisible();
  await expect(page.locator('.kad-level')).toHaveCount(10);
  await expect(page.locator('.kad-level:disabled')).toHaveCount(9);
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#hud')).toBeVisible();
  const langkau = page.locator('#b-langkau');
  await expect(langkau).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('r');
  await expect(langkau).toBeHidden();
  await page.keyboard.press('r');
  await expect(langkau).toBeVisible();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(folder, `p4b-langkau-${info.project.name}.png`), caret: 'initial' });
  await langkau.click();
  await expect(page.locator('#hud-nama')).toContainText('Level 2');
  // Finish level 2 on par, then reload: level 1 skipped, level 2 done, level 3 open.
  for (const k of kunciPar(bacaLevel(2))) await page.keyboard.press(k);
  await expect(page.locator('#lapisan')).toBeVisible();
  await page.reload();
  await page.locator('#b-main').click();
  await expect(page.locator('.kad-level.dilangkau')).toHaveCount(1);
  await expect(page.locator('.kad-level.selesai')).toHaveCount(1);
  await expect(page.locator('.kad-level:disabled')).toHaveCount(7);
  await expect(page.locator('.kad-level.semasa')).toHaveAttribute('data-perintah', 'mainLevel:0');
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(folder, `p4b-pilih-${info.project.name}.png`), caret: 'initial' });
  // Pause menu from level 3 offers the level select; nothing overflows on a 320 px screen.
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('[data-perintah="mainLevel:2"]').click();
  await expect(page.locator('#hud-nama')).toContainText('Level 3');
  await page.keyboard.press('Escape');
  await expect(page.locator('#lapisan')).toBeVisible();
  const h = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  expect(h.s).toBeLessThanOrEqual(h.c);
  await page.locator('#lapisan-butang button', { hasText: en['jeda.pilih'] }).click();
  await expect(page.locator('#pilih')).toBeVisible();
  expect(ralat).toEqual([]);
});
