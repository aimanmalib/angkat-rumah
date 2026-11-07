import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { bacaLevel, kunciPar } from './jalan';

// Look check (PELAN P3): title and level 3 in the art direction, on WebKit iPhone 13 and Chromium 1440×900.
// Screenshots go to $AUTOPILOT_BUKTI_DIR on the host (evidence for the owner's look review), else test-results/rupa.

const folder = process.env.AUTOPILOT_BUKTI_DIR ?? 'test-results/rupa';

// Playwright's WebKit screenshot injects its own stylesheet, which the staging CSP (D-15) refuses and logs. Console errors are
// ignored only while a screenshot is being taken; everything the game itself logs still fails the test.
let dalamTangkapan = false;

async function tangkap(page: Page, nama: string, projek: string): Promise<void> {
  mkdirSync(folder, { recursive: true });
  await page.waitForTimeout(400);
  dalamTangkapan = true;
  try {
    await page.screenshot({ path: join(folder, `p3-${nama}-${projek}.png`), caret: 'initial' });
  } finally {
    dalamTangkapan = false;
  }
}

async function tiadaLimpahan(page: Page): Promise<void> {
  const h = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  expect(h.s).toBeLessThanOrEqual(h.c);
}

// During play the title buttons must be gone (not merely off-screen) and the board column must sit centred: an unscoped
// portrait rule once kept #tajuk-butang displayed, squeezing the board left on iPhone (reviewer, 7 Nov).
async function papanBerpusatTanpaTajuk(page: Page): Promise<void> {
  await expect(page.locator('#tajuk-butang')).toBeHidden();
  await expect(page.locator('#b-main')).toBeHidden();
  const lebar = page.viewportSize()?.width ?? 0;
  expect(lebar).toBeGreaterThan(0);
  for (const id of ['#papan', '#kanvas']) {
    const kotak = await page.locator(id).boundingBox();
    expect(kotak, id).not.toBeNull();
    const kiri = kotak!.x;
    const kanan = lebar - (kotak!.x + kotak!.width);
    expect(Math.abs(kiri - kanan), `${id} kiri ${kiri} kanan ${kanan}`).toBeLessThanOrEqual(2);
  }
}

test('tajuk dan L3 dalam arah seni', async ({ page }, info) => {
  const ralat: string[] = [];
  page.on('console', (m) => m.type() === 'error' && !dalamTangkapan && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  await page.goto('./');
  await expect(page.locator('#tajuk-nama')).toHaveText('Angkat Rumah');
  await expect(page.locator('#b-main')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await tiadaLimpahan(page);
  await tangkap(page, 'tajuk', info.project.name);

  // Language toggle relabels the title without reload.
  await page.locator('[data-bahasa="ms"]').click();
  await expect(page.locator('#b-main')).toHaveText('Main');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
  await page.locator('[data-bahasa="en"]').click();

  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#hud')).toBeVisible();
  await papanBerpusatTanpaTajuk(page);
  for (const id of [1, 2]) {
    for (const k of kunciPar(bacaLevel(id))) await page.keyboard.press(k);
    await expect(page.locator('#lapisan')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('#lapisan')).toBeHidden();
  }
  // Level 3 partway: the house straddles the hen row so the see-through floor shows.
  const l3 = kunciPar(bacaLevel(3));
  for (const k of l3.slice(0, Math.ceil(l3.length / 2))) await page.keyboard.press(k);
  await tiadaLimpahan(page);
  await tangkap(page, 'l3', info.project.name);
  expect(ralat).toEqual([]);
});

test('tajuk pada 320 px dan landskap telefon tidak melimpah', async ({ page }, info) => {
  for (const vp of [{ width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(vp);
    await page.goto('./');
    await expect(page.locator('#b-main')).toBeVisible();
    await tiadaLimpahan(page);
    const kotak = await page.locator('#b-main').boundingBox();
    expect(kotak && kotak.y + kotak.height).toBeLessThanOrEqual(vp.height);
    await tangkap(page, `tajuk-${vp.width}x${vp.height}`, info.project.name);
    // Level select at the same size must not overflow either, then into play: title buttons gone, board centred
    // (320 px portrait is the narrow-portrait CSS branch).
    await page.locator('#b-main').click();
    await expect(page.locator('#pilih')).toBeVisible();
    await tiadaLimpahan(page);
    await tangkap(page, `pilih-${vp.width}x${vp.height}`, info.project.name);
    await page.locator('[data-perintah="mainLevel:0"]').click();
    await expect(page.locator('#hud')).toBeVisible();
    await tiadaLimpahan(page);
    await papanBerpusatTanpaTajuk(page);
    await tangkap(page, `main-${vp.width}x${vp.height}`, info.project.name);
  }
});
