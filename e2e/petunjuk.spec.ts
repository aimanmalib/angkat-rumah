import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// J4 (v1.0.1): the level 1 and level 4 hints follow the device. A phone player who taps gets the touch wording; a desktop
// player gets the keyboard wording.
const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8')) as Record<string, string>;

test('J4: the level 1 hint matches the device', async ({ page }, info) => {
  const sentuh = info.project.use.hasTouch === true;
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  const main = page.locator('#b-main');
  const l1 = page.locator('[data-perintah="mainLevel:0"]');
  if (sentuh) {
    await main.tap();
    await l1.tap();
  } else {
    await main.click();
    await l1.click();
  }
  await expect(page.locator('#petunjuk')).toHaveText(en[sentuh ? 'petunjuk.l1.sentuh' : 'petunjuk.l1']!);
});
