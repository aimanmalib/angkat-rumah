import { expect, test } from '@playwright/test';

// PRD H7: the AudioContext is created in the first gesture and is running after the first move; sound files are
// fetched from the bundle only; no console errors. The engine mirrors the context state on <html data-audio>, and
// (v1.3.1) the ambience mix on <html data-suasana> (birds, crickets).

test('AudioContext berjalan selepas gerakan pertama, tanpa ralat konsol', async ({ page }) => {
  const ralat: string[] = [];
  page.on('console', (m) => m.type() === 'error' && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  const permintaan: string[] = [];
  page.on('request', (r) => r.url().includes('/audio/') && permintaan.push(r.url()));
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await expect(page.locator('#tajuk')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-audio', /./);
  await expect(page.locator('html')).toHaveAttribute('data-suasana', '0.00,1.00');
  await page.keyboard.press('Enter');
  await expect(page.locator('#pilih')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hud')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-audio', 'running');
  // v1.3.1: the kampung ambience follows the scene: crickets behind the dusk title and select, birds on level 1 (morning).
  await expect(page.locator('html')).toHaveAttribute('data-suasana', '1.00,0.00');
  await expect.poll(() => permintaan.length).toBeGreaterThanOrEqual(6);
  const asal = new URL(page.url()).origin;
  for (const u of permintaan) expect(u.startsWith(asal)).toBe(true);
  // Mute with M is announced and persists.
  await page.keyboard.press('m');
  await expect(page.locator('#status')).toHaveText(/off|mati/i);
  const simpanan = await page.evaluate(() => JSON.parse(localStorage.getItem('angkat-rumah') ?? '{}') as { senyap?: boolean });
  expect(simpanan.senyap).toBe(true);
  expect(ralat).toEqual([]);
});
