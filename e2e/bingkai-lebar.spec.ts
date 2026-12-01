import { expect, test, type FrameLocator, type Page } from '@playwright/test';

// J1 (v1.0.1): in a wide frame (the itch embed at 960 × 540, any 16:9 fullscreen) the controls move to the sides so the
// board keeps the frame's height. Measured after real mouse clicks on Play and level 1, as an itch player starts the game. Each test
// opens its own desktop-shaped context; in the iPhone project that context inherits the touch profile (coarse pointer).
const SISI = 'dpad papan aksi';
// v1.3.3: the D-pad no longer appears on mouse movement or menu clicks, only when the board is pressed (or on touch), so a
// keyboard player in the itch frame keeps the large board; pressing the board brings the pad back at the J1 size.
const BINGKAI = [
  { lebar: 960, tinggi: 540, sisi: true, minKanvas: 780, minDenganPad: 620 },
  { lebar: 1152, tinggi: 648, sisi: true, minKanvas: 970, minDenganPad: 800 },
  { lebar: 1440, tinggi: 900, sisi: false, minKanvas: 1300, minDenganPad: 1100 }, // 16:10, below 5:3: the v1.0.0 layout
];

// v1.3.5: no control may lie on the board. Sizes alone missed it: with the pad shown and the side column left one button
// wide, the 148 px pad sat on a full-size board and every size check still passed (independent review of v1.3.4).
const diAtasPapan = (akar: Page | FrameLocator): Promise<string[]> =>
  akar.locator('#pentas').evaluate(() => {
    const k = document.querySelector('#kanvas')!.getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>('#dpad .butang, #aksi .butang')]
      .filter((b) => b.offsetParent !== null)
      .filter((b) => {
        const r = b.getBoundingClientRect();
        return r.left < k.right - 1 && r.right > k.left + 1 && r.top < k.bottom - 1 && r.bottom > k.top + 1;
      })
      .map((b) => b.dataset.kunci ?? '?');
  });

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
    if (await page.evaluate(() => matchMedia('(pointer: coarse)').matches)) {
      // A touch device (this project's context inherits the iPhone profile): the pad is there from the start, J1 size.
      await expect(page.locator('#dpad')).toBeVisible();
      await expect.poll(lebar).toBeGreaterThanOrEqual(b.minDenganPad);
    } else {
      await expect.poll(lebar).toBeGreaterThanOrEqual(b.minKanvas);
      await expect(page.locator('#dpad')).toBeHidden();
      expect(await diAtasPapan(page)).toEqual([]);
      // A mouse player who presses the board gets the on-screen pad, and the board keeps the J1 size beside it.
      await page.locator('#papan').click();
      await expect(page.locator('#dpad')).toBeVisible();
      await expect.poll(lebar).toBeGreaterThanOrEqual(b.minDenganPad);
    }
    expect(await diAtasPapan(page)).toEqual([]);
    const h = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    expect(h.s).toBeLessThanOrEqual(h.c);
    expect(ralat).toEqual([]);
    await ctx.close();
  });
}

// v1.3.4: itch draws its fullscreen button (30 × 30, 8 px from the edges; measured on the draft page) over the bottom-right
// corner of the 960 × 540 embed, where the restart button sat, so a click on restart went fullscreen. In a frame the action
// buttons now keep that corner clear; at the top level (Pages) they stay where they were.
const SUDUT_ITCH = 38;

// A host page on the game's origin that only holds the frame, as itch's page does, at the frame's top left (so page
// coordinates are frame coordinates); then Play and level 1 inside the frame.
const bukaBingkai = async (page: Page, lebar: number, tinggi: number): Promise<FrameLocator> => {
  await page.route(`**/hos-bingkai-${lebar}x${tinggi}.html`, (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><iframe src="./" width="${lebar}" height="${tinggi}" style="border:0;position:absolute;left:0;top:0"></iframe>`,
    }),
  );
  await page.goto(`./hos-bingkai-${lebar}x${tinggi}.html`);
  const f = page.frameLocator('iframe');
  await expect(f.locator('#b-main')).not.toBeEmpty();
  await f.locator('#b-main').click();
  await f.locator('[data-perintah="mainLevel:0"]').click();
  await expect(f.locator('#kanvas')).toBeVisible();
  return f;
};
const lebarKanvas = (akar: Page | FrameLocator) => () => akar.locator('#kanvas').evaluate((el) => el.getBoundingClientRect().width);

test('J1: in a 960 × 540 embed the restart button keeps clear of the host fullscreen button', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 640 }, baseURL });
  const page = await ctx.newPage();
  const ralat: string[] = [];
  page.on('pageerror', (e) => ralat.push(e.message));
  const f = await bukaBingkai(page, 960, 540);
  const sentuh = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  const butang = f.locator('[data-perintah="mulaSemula"]');
  await expect(butang).toBeVisible();
  // The frame sits at the page's top left, so page coordinates are frame coordinates.
  const kotak = async () => (await butang.boundingBox())!;
  const bawah = async () => {
    const k = await kotak();
    return k.y + k.height;
  };
  await expect.poll(bawah).toBeLessThanOrEqual(540 - SUDUT_ITCH);
  expect((await kotak()).x + (await kotak()).width).toBeGreaterThan(960 - SUDUT_ITCH); // still the right-hand column
  // The gap costs the board nothing in this layout: the same floors as at the top level (BINGKAI).
  await expect.poll(lebarKanvas(f)).toBeGreaterThanOrEqual(sentuh ? 620 : 780);
  expect(await diAtasPapan(f)).toEqual([]);
  // Pressing the board brings the pad on a mouse device; the corner stays clear in that layout too.
  await f.locator('#papan').click();
  await expect(f.locator('#dpad')).toBeVisible();
  await expect.poll(bawah).toBeLessThanOrEqual(540 - SUDUT_ITCH);
  await expect.poll(lebarKanvas(f)).toBeGreaterThanOrEqual(620);
  expect(await diAtasPapan(f)).toEqual([]);
  // At the top level nothing moves: the restart button sits in the corner, within one gap of the bottom.
  await page.goto('./');
  await page.setViewportSize({ width: 960, height: 540 });
  await expect(page.locator('#b-main')).not.toBeEmpty();
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  const atas = page.locator('[data-perintah="mulaSemula"]');
  await expect(atas).toBeVisible();
  const k = (await atas.boundingBox())!;
  expect(k.y + k.height).toBeGreaterThan(540 - SUDUT_ITCH);
  expect(ralat).toEqual([]);
  await ctx.close();
});

// v1.3.5: below 5:3 the gap is not kept. itch's own fullscreen shows the frame alone, without its button, and on a 16:10
// screen the gap took 40 px of height off the board in v1.3.4 (1337 × 752 → 1266 × 712 at 1440 × 900).
test('J1: in a 16:10 frame the board keeps its top-level size', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, baseURL });
  const page = await ctx.newPage();
  const f = await bukaBingkai(page, 1440, 900);
  if (!(await page.evaluate(() => matchMedia('(pointer: coarse)').matches))) {
    await expect(f.locator('#dpad')).toBeHidden();
    await expect.poll(lebarKanvas(f)).toBeGreaterThanOrEqual(1300);
    expect(await diAtasPapan(f)).toEqual([]);
    await f.locator('#papan').click();
  }
  await expect(f.locator('#dpad')).toBeVisible();
  await expect.poll(lebarKanvas(f)).toBeGreaterThanOrEqual(1100);
  expect(await diAtasPapan(f)).toEqual([]);
  await ctx.close();
});

// v1.3.5: an itch voter often clicks the frame to give it focus before anything else. The title scene is drawn on the
// board's canvas, and in v1.3.3 and v1.3.4 that click brought the pad, and the smaller board, for the whole session.
test('J1: a mouse click on the title scene does not bring the pad', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, baseURL });
  const page = await ctx.newPage();
  test.skip(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), 'touch profile: the pad shows from the start');
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty();
  await page.locator('#kanvas').click({ position: { x: 200, y: 200 } });
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#dpad')).toBeHidden();
  await expect.poll(lebarKanvas(page)).toBeGreaterThanOrEqual(780);
  // During play the same click on the board does bring it.
  await page.locator('#papan').click();
  await expect(page.locator('#dpad')).toBeVisible();
  await ctx.close();
});

// v1.3.3: with the pad hidden, a mouse-only player still moves the house by dragging on the board (the level 1 hint says
// so). The press brings the pad and resizes the board mid-drag; the move must still count.
test('J1: a mouse drag on the board moves the house in the itch frame', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, baseURL });
  const page = await ctx.newPage();
  test.skip(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), 'touch profile: covered by the swipe tests');
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty();
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#dpad')).toBeHidden();
  const mula = await page.locator('#hud-langkah').textContent();
  const k = (await page.locator('#kanvas').boundingBox())!;
  const x = k.x + k.width / 2;
  const y = k.y + k.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 4 });
  await page.mouse.move(x + 120, y, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('#dpad')).toBeVisible();
  await expect(page.locator('#hud-langkah')).not.toHaveText(mula!);
  await expect(page.locator('#hud-langkah')).toContainText('1');
  await ctx.close();
});
