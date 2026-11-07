import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { bacaLevel, kunciPar } from './jalan';

// Every level (PELAN P4a): play level 1 to the last with the par path computed from the game's own rules (e2e/jalan.ts).
// Each win card must report exactly par steps; after the last level come the feast card and the tradition card (P4b), and
// the level select then shows every level finished.
// Each level from 4 up is captured at its start as evidence for the look review ($AUTOPILOT_BUKTI_DIR, else test-results/level).

const folder = process.env.AUTOPILOT_BUKTI_DIR ?? 'test-results/level';
const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8')) as Record<string, string>;
const bilangan = readdirSync(new URL('../levels/', import.meta.url)).filter((f) => /^\d\d-.*\.json$/.test(f)).length;
const teks = (kunci: string, nilai: Record<string, number>): string =>
  en[kunci]!.replace(/\{(\w+)\}/g, (_, k: string) => String(nilai[k]));

test('semua level selesai pada par, kemudian kenduri, kad tradisi dan pilih level penuh', async ({ page }, info) => {
  test.setTimeout(180_000);
  mkdirSync(folder, { recursive: true });
  const ralat: string[] = [];
  let dalamTangkapan = false; // WebKit screenshots inject a stylesheet the CSP refuses (see rupa.spec.ts)
  page.on('console', (m) => m.type() === 'error' && !dalamTangkapan && ralat.push(m.text()));
  page.on('pageerror', (e) => ralat.push(e.message));
  await page.goto('./');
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
      dalamTangkapan = true;
      try {
        await page.screenshot({ path: join(folder, `p4a-l${id}-${info.project.name}.png`), caret: 'initial' });
      } finally {
        dalamTangkapan = false;
      }
    }
    for (const k of kunciPar(level)) await page.keyboard.press(k);
    await expect(page.locator('#lapisan')).toBeVisible();
    await expect(page.locator('#lapisan-teks')).toHaveText(teks('menang.teks', { langkah: level.par, par: level.par }));
    await page.keyboard.press('Enter');
  }
  // Feast over the dusk scene, then the tradition card with its sources, then the level select with every card finished.
  await expect(page.locator('#lapisan')).toBeVisible();
  await expect(page.locator('#lapisan-tajuk')).toHaveText(en['kenduri.tajuk']!);
  await page.waitForTimeout(400);
  dalamTangkapan = true;
  try {
    await page.screenshot({ path: join(folder, `p4b-kenduri-${info.project.name}.png`), caret: 'initial' });
  } finally {
    dalamTangkapan = false;
  }
  await page.keyboard.press('Enter');
  await expect(page.locator('#lapisan-tajuk')).toHaveText(en['tradisi.tajuk']!);
  await expect(page.locator('#lapisan-sumber a')).toHaveCount(4);
  for (const a of await page.locator('#lapisan-sumber a').all()) {
    expect(await a.getAttribute('href')).toMatch(/^https:\/\//);
    expect(await a.getAttribute('rel')).toContain('noopener');
  }
  dalamTangkapan = true;
  try {
    await page.screenshot({ path: join(folder, `p4b-tradisi-${info.project.name}.png`), caret: 'initial' });
  } finally {
    dalamTangkapan = false;
  }
  await page.keyboard.press('Enter');
  await expect(page.locator('#lapisan')).toBeHidden();
  await expect(page.locator('#pilih')).toBeVisible();
  await expect(page.locator('.kad-level.selesai')).toHaveCount(bilangan);
  expect(ralat).toEqual([]);
});
