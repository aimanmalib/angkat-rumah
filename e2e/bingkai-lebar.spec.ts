import { expect, test } from '@playwright/test';

// J1 (v1.0.1): in a wide frame (the itch embed at 960 × 540, any 16:9 fullscreen) the controls move to the sides so the
// board keeps the frame's height. Measured after a real mouse click on Play, as an itch player starts the game. Each test
// opens its own desktop-shaped context, so the iPhone project checks the same frames in WebKit with a mouse.
const SISI = 'dpad papan aksi';
const BINGKAI = [
  { lebar: 960, tinggi: 540, sisi: true, minKanvas: 620 },
  { lebar: 1152, tinggi: 648, sisi: true, minKanvas: 800 },
  { lebar: 1440, tinggi: 900, sisi: false, minKanvas: 0 }, // 16:10, below 5:3: the v1.0.0 layout
];

for (const b of BINGKAI) {
  test(`J1: board in a ${b.lebar} × ${b.tinggi} frame`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ viewport: { width: b.lebar, height: b.tinggi }, baseURL });
    const page = await ctx.newPage();
    const ralat: string[] = [];
    page.on('console', (m) => m.type() === 'error' && ralat.push(m.text()));
    page.on('pageerror', (e) => ralat.push(e.message));
    await page.goto('./');
    await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
    await page.locator('#b-main').click();
    await page.locator('[data-perintah="mainLevel:0"]').click();
    await expect(page.locator('#kanvas')).toBeVisible();
    const susun = () => page.locator('#pentas').evaluate((el) => getComputedStyle(el).gridTemplateAreas);
    if (b.sisi) await expect.poll(susun).toContain(SISI);
    else await expect.poll(susun).not.toContain(SISI);
    const lebar = () => page.locator('#kanvas').evaluate((el) => el.getBoundingClientRect().width);
    await expect.poll(lebar).toBeGreaterThanOrEqual(b.minKanvas);
    const h = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    expect(h.s).toBeLessThanOrEqual(h.c);
    expect(ralat).toEqual([]);
    await ctx.close();
  });
}
