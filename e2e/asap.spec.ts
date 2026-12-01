import { expect, test } from '@playwright/test';

// Smoke (PELAN P2b, P4b): the page loads with its title screen, Enter opens the level select and Enter again starts play, no console errors, and level 1 is won with four right arrows
// (par 4, PRD §4.6) in at most 10 s. The on-screen D-pad path is covered too, because the owner plays on an iPhone.

const KANAN_L1 = 4;

function kumpulRalat(page: import('@playwright/test').Page): string[] {
  const ralat: string[] = [];
  page.on('console', (m) => m.type() === 'error' && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  return ralat;
}

test('tajuk dimuat dan L1 menang dengan anak panah kanan', async ({ page }) => {
  const ralat = kumpulRalat(page);
  const mula = Date.now();
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await expect(page).toHaveTitle('Angkat Rumah');
  await expect(page.locator('#tajuk')).toBeVisible();
  await page.keyboard.press('Enter');
  // Level select (P4b): the current card has focus, so a second Enter starts level 1.
  await expect(page.locator('#pilih')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#hud-langkah')).not.toBeEmpty();
  await expect(page.locator('#lapisan')).toBeHidden();
  for (let i = 0; i < KANAN_L1; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('#lapisan')).toBeVisible({ timeout: 10_000 });
  expect(Date.now() - mula).toBeLessThanOrEqual(10_000);
  const halaman = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  expect(halaman.s).toBeLessThanOrEqual(halaman.c);
  expect(ralat).toEqual([]);
});

// v1.3.6 (D-63): the page carries the logo as its icon (a data URI, no /favicon.ico request) and the link-preview tags.
test('kepala laman: ikon logo dan pratonton pautan', async ({ page, request }) => {
  const ralat = kumpulRalat(page);
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty();
  const cfg = (await (await request.get('./config/game.json')).json()) as { laman: { url: string; imej_sosial: { url: string } } };
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /^data:image\/svg\+xml,%3Csvg/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', cfg.laman.imej_sosial.url);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', cfg.laman.url);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  expect(ralat).toEqual([]);
});

test('L1 menang dengan butang D-pad skrin', async ({ page }) => {
  const ralat = kumpulRalat(page);
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await page.locator('#papan').click();
  const kanan = page.locator('[data-perintah="gerak:kanan"]');
  await expect(kanan).toBeVisible();
  for (let i = 0; i < KANAN_L1; i++) await kanan.click();
  await expect(page.locator('#lapisan')).toBeVisible({ timeout: 10_000 });
  expect(ralat).toEqual([]);
});
