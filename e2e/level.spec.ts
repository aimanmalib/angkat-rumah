import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { bacaLevel, kunciPar } from './jalan';
import { pantauRalat } from './ralat';

// Every level (PELAN P4a): play level 1 to the last with the par path computed from the game's own rules (e2e/jalan.ts).
// Each win card must report exactly par steps; after the last level come the feast card and the tradition card (P4b), and
// the level select then shows every level finished.
// Each level from 4 up is captured at its start as evidence for the look review ($AUTOPILOT_BUKTI_DIR, else test-results/level).

const folder = process.env.AUTOPILOT_BUKTI_DIR ?? 'test-results/level';
const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8')) as Record<string, string>;
const bilangan = readdirSync(new URL('../levels/', import.meta.url)).filter((f) => /^\d\d-.*\.json$/.test(f)).length;
// v1.3.0: the feast follows the last level of each part (config `bahagian`), then the select opens on the next part.
const cfg = JSON.parse(readFileSync(new URL('../public/config/game.json', import.meta.url), 'utf8')) as { bahagian: { dari: number }[] };
const akhirBahagian = new Set([...cfg.bahagian.slice(1).map((b) => b.dari - 1), bilangan]);
const teks = (kunci: string, nilai: Record<string, number>): string =>
  en[kunci]!.replace(/\{(\w+)\}/g, (_, k: string) => String(nilai[k]));

/**
 * The overlay card must fit the screen without scrolling the page, and its button's focus ring (3 px + 2 px offset)
 * must end inside the card. On iPhone 13 the tradition card once pushed the page 23 px taller and the feast card hid
 * every mat of the scene (reviewer, 7 Nov); the feast card may cover at most half the height so the yard stays in view.
 */
async function kadMuat(page: Page, bahagianMaks: number): Promise<void> {
  const u = await page.evaluate(() => {
    const kotak = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const d = document.documentElement;
    const kad = kotak('#lapisan-kad');
    const butang = kotak('#lapisan-butang button');
    return { lebar: d.clientWidth, tinggi: d.clientHeight, lebarTatal: d.scrollWidth, tinggiTatal: d.scrollHeight, kad, butang };
  });
  expect(u.lebarTatal, 'no horizontal page scroll').toBeLessThanOrEqual(u.lebar);
  expect(u.tinggiTatal, 'no vertical page scroll').toBeLessThanOrEqual(u.tinggi);
  expect(u.kad.bottom, 'card inside the viewport').toBeLessThanOrEqual(u.tinggi);
  expect(u.butang.bottom + 5, 'focus ring inside the card').toBeLessThanOrEqual(u.kad.bottom);
  expect(u.kad.height / u.tinggi, 'card height share').toBeLessThanOrEqual(bahagianMaks);
}

test('semua level selesai pada par, kemudian kenduri, kad tradisi dan pilih level penuh', async ({ page }, info) => {
  // 26 levels since v1.3.0 (10 took 41.7 s on WebKit); the host is shared, so the budget is generous.
  test.setTimeout(900_000);
  mkdirSync(folder, { recursive: true });
  const { ralat, tangkap } = pantauRalat(page);
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#hud')).toBeVisible();
  for (let id = 1; id <= bilangan; id++) {
    const level = bacaLevel(id);
    await expect(page.locator('#hud-nama')).toContainText(en[level.nama_kunci]!);
    await expect(page.locator('#hud-langkah')).toHaveText(teks('hud.langkah', { langkah: 0, par: level.par }));
    if (id >= 4) {
      await page.waitForTimeout(400);
      await tangkap(join(folder, `p4a-l${id}-${info.project.name}.png`));
    }
    for (const k of kunciPar(level)) await page.keyboard.press(k);
    await expect(page.locator('#lapisan')).toBeVisible();
    // Played at par, so the win card carries the star (v1.3.3).
    await expect(page.locator('#lapisan-teks')).toHaveText(teks('menang.teks_par', { langkah: level.par, par: level.par }));
    await page.keyboard.press('Enter');
    if (akhirBahagian.has(id) && id < bilangan) {
      // End of a part before the last: feast, tradition card, then the select with the next part's first card current.
      await expect(page.locator('#lapisan-tajuk')).toHaveText(en['kenduri.tajuk']!);
      await page.keyboard.press('Enter');
      await expect(page.locator('#lapisan-tajuk')).toHaveText(en['tradisi.tajuk']!);
      await page.keyboard.press('Enter');
      await expect(page.locator('#pilih')).toBeVisible();
      const semasa = page.locator('.kad-level.semasa');
      await expect(semasa).toHaveAttribute('data-perintah', `mainLevel:${id}`);
      await expect(semasa).toBeFocused();
      await expect(semasa).toBeInViewport();
      // The arrow keys move between cards in the select (v1.3.0), and Enter still starts the focused one.
      await page.keyboard.press('ArrowRight');
      await expect(page.locator(`[data-perintah="mainLevel:${id + 1}"]`)).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(semasa).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('#hud')).toBeVisible();
    }
  }
  // Feast over the dusk scene, then the tradition card with its sources, then the level select with every card finished.
  await expect(page.locator('#lapisan')).toBeVisible();
  await expect(page.locator('#lapisan-tajuk')).toHaveText(en['kenduri.tajuk']!);
  await page.waitForTimeout(400);
  await kadMuat(page, 0.5);
  await tangkap(join(folder, `p4b-kenduri-${info.project.name}.png`));
  await page.keyboard.press('Enter');
  await expect(page.locator('#lapisan-tajuk')).toHaveText(en['tradisi.tajuk']!);
  await expect(page.locator('#lapisan-sumber a')).toHaveCount(4);
  for (const a of await page.locator('#lapisan-sumber a').all()) {
    expect(await a.getAttribute('href')).toMatch(/^https:\/\//);
    expect(await a.getAttribute('rel')).toContain('noopener');
  }
  await kadMuat(page, 1);
  await tangkap(join(folder, `p4b-tradisi-${info.project.name}.png`));
  await page.keyboard.press('Enter');
  await expect(page.locator('#lapisan')).toBeHidden();
  await expect(page.locator('#pilih')).toBeVisible();
  await expect(page.locator('.kad-level.selesai')).toHaveCount(bilangan);
  expect(ralat).toEqual([]);
});
