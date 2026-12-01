import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { bacaLevel, kunciPar } from '../../e2e/jalan';

/**
 * `pnpm shots` (PRD §8, H8): the itch cover (630×500), the link-preview card (1200×630, v1.3.6), seven 1280×720 screenshots and a 10 s GIF of level 7 (crossing the streams,
 * nudging the sleeping buffalo off the new plot, winning). Every size, file name, level and timing lives in tools/shots/shots.json. Output goes to docs/media/.
 */

interface Cubaan {
  lebar: number;
  fps: number;
}
const C = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8')) as {
  folder: string;
  kulit: {
    fail: string;
    lebar: number;
    tinggi: number;
    skala_peranti: number;
    masa_hari: number;
    kanvas_lebar: number;
    kanvas_atas: number;
    tajuk_px: number;
    kamus_px: number;
  };
  /** v1.3.6 (D-63): the link-preview card for the browser build's page (og:image), laid out like the cover; JPEG under `had_bait`. */
  sosial: {
    fail: string;
    lebar: number;
    tinggi: number;
    skala_peranti: number;
    masa_hari: number;
    kanvas_lebar: number;
    kanvas_atas: number;
    tajuk_px: number;
    kamus_px: number;
    kualiti_jpeg: number;
    had_bait: number;
  };
  tangkapan: {
    lebar: number;
    tinggi: number;
    tunggu_ms: number;
    tunggu_menang_ms: number;
    fail: Record<'tajuk' | 'tengah' | 'menang' | 'akhir' | 'kenduri', string>;
    level_tengah: number;
    level_menang: number;
  };
  gif: {
    fail: string;
    level: number;
    jeda_kunci_ms: number;
    tunggu_awal_ms: number;
    tunggu_akhir_ms: number;
    saat: number;
    had_bait: number;
    cubaan: Cubaan[];
  };
  bahagian2: {
    /** Level select with part 1 finished: the part 2 heading and its first cards in view. */
    pilih: string;
    /** A part 2 level, captured partway through its par path. */
    level: number;
    langkah: number;
    fail_level: string;
  };
};
const folder = new URL(`../../${C.folder}/`, import.meta.url).pathname;
const T = C.tangkapan;
// The screenshot run plays part 1 (levels 1 to 10), which ends in the first feast (v1.3.0: one feast per part).
const bilangan = 10;

async function tangkap(page: Page, fail: string, tunggu = T.tunggu_ms): Promise<void> {
  await page.waitForTimeout(tunggu);
  await page.screenshot({ path: join(folder, fail), caret: 'initial' });
}

async function bukaTajuk(page: Page): Promise<void> {
  await page.goto('./');
  await expect(page.locator('#b-main')).not.toBeEmpty(); // config loaded, handlers attached
  await page.evaluate(() => document.fonts.ready);
}

/** A save with levels 1..n finished at par, so the level select opens straight onto level n + 1. */
function simpananHingga(n: number): string {
  const selesai: Record<string, number> = {};
  for (let id = 1; id <= n; id++) selesai[String(id)] = bacaLevel(id).par;
  return JSON.stringify({ versi: 1, selesai, dilangkau: [], bahasa: 'en' });
}

async function konteks(browser: Browser, lebar: number, tinggi: number, simpanan?: string, video?: string) {
  const ctx = await browser.newContext({
    viewport: { width: lebar, height: tinggi },
    deviceScaleFactor: 1,
    ...(video ? { recordVideo: { dir: video, size: { width: lebar, height: tinggi } } } : {}),
  });
  if (simpanan) await ctx.addInitScript((s) => localStorage.setItem('angkat-rumah', s), simpanan);
  return ctx;
}

test.beforeAll(() => mkdirSync(folder, { recursive: true }));

/**
 * Cover (PELAN §J6): the title scene repainted at the morning hour (config served with `seni.masa_hari_tajuk` = `kulit.masa_hari`),
 * no buttons, the canvas enlarged so the house and its bearers fill about 60 % of the frame, and the title words from the DOM laid
 * over a plain dark fade at the top. Every pixel is still the game's own drawing.
 */
type Kulit = Pick<typeof C.kulit, 'lebar' | 'tinggi' | 'skala_peranti' | 'masa_hari' | 'kanvas_lebar' | 'kanvas_atas' | 'tajuk_px' | 'kamus_px'>;

function gayaKulit(K: Kulit): string {
  return `
    #pentas.di-tajuk { display: block !important; padding: 0 !important; }
    #tajuk-butang, #status { display: none !important; }
    #papan { position: absolute; inset: 0; overflow: hidden; }
    #kanvas { position: absolute; left: 50%; top: ${K.kanvas_atas}px; transform: translateX(-50%);
      width: ${K.kanvas_lebar}px !important; height: ${(K.kanvas_lebar * 9) / 16}px !important; }
    #tajuk { position: absolute; inset: 0 0 auto; z-index: 2; padding: 22px 16px 64px;
      background: linear-gradient(to bottom, rgb(27 23 18 / 0.94) 0%, rgb(27 23 18 / 0.78) 58%, rgb(27 23 18 / 0) 100%); }
    #tajuk-nama { font-size: ${K.tajuk_px}px; white-space: nowrap; }
    #tajuk-kamus { font-size: ${K.kamus_px}px; color: var(--krim); max-width: none; }`;
}

/** The title scene laid out as a cover (`gayaKulit`) at the hour `K.masa_hari`, then `simpan` takes the picture. */
async function adeganKulit(browser: Browser, K: Kulit, simpan: (page: Page) => Promise<unknown>): Promise<void> {
  const ctx = await browser.newContext({ viewport: { width: K.lebar, height: K.tinggi }, deviceScaleFactor: K.skala_peranti });
  await ctx.route('**/config/game.json', async (route) => {
    const jawapan = await route.fetch();
    const cfg = (await jawapan.json()) as { seni: { masa_hari_tajuk: number } };
    cfg.seni.masa_hari_tajuk = K.masa_hari;
    await route.fulfill({ response: jawapan, json: cfg });
  });
  const page = await ctx.newPage();
  await bukaTajuk(page);
  await page.addStyleTag({ content: gayaKulit(K) });
  await page.waitForTimeout(T.tunggu_ms);
  await simpan(page);
  await ctx.close();
}

test('kulit itch', async ({ browser }) => {
  const K = C.kulit;
  await adeganKulit(browser, K, (page) => page.screenshot({ path: join(folder, K.fail), scale: 'css', caret: 'initial' }));
});

test('kad sosial 1200x630', async ({ browser }) => {
  const S = C.sosial;
  const keluar = join(folder, S.fail);
  await adeganKulit(browser, S, (page) =>
    page.screenshot({ path: keluar, scale: 'css', caret: 'initial', type: 'jpeg', quality: S.kualiti_jpeg }),
  );
  const saiz = statSync(keluar).size;
  expect(saiz, `kad sosial ${saiz} bait`).toBeLessThanOrEqual(S.had_bait);
});

test('tangkapan 1280x720: tajuk, level, menang, kenduri', async ({ browser }) => {
  const ctx = await konteks(browser, T.lebar, T.tinggi);
  const page = await ctx.newPage();
  await bukaTajuk(page);
  await tangkap(page, T.fail.tajuk);
  await page.locator('#b-main').click();
  await page.locator('[data-perintah="mainLevel:0"]').click();
  await expect(page.locator('#hud')).toBeVisible();
  for (let id = 1; id <= bilangan; id++) {
    const kunci = kunciPar(bacaLevel(id));
    if (id === T.level_tengah) {
      // Halfway: the house has left its start and the fence lane is in view.
      const separuh = Math.ceil(kunci.length / 2);
      for (const k of kunci.slice(0, separuh)) await page.keyboard.press(k);
      await tangkap(page, T.fail.tengah);
      for (const k of kunci.slice(separuh)) await page.keyboard.press(k);
    } else {
      if (id === bilangan) await tangkap(page, T.fail.akhir);
      for (const k of kunci) await page.keyboard.press(k);
    }
    await expect(page.locator('#lapisan')).toBeVisible();
    if (id === T.level_menang) await tangkap(page, T.fail.menang, T.tunggu_menang_ms);
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('#lapisan')).toBeVisible();
  await tangkap(page, T.fail.kenduri, T.tunggu_menang_ms);
  await ctx.close();
});

test('tangkapan bahagian 2: pilih level dan satu level', async ({ browser }) => {
  const B = C.bahagian2;
  const ctx = await konteks(browser, T.lebar, T.tinggi, simpananHingga(bilangan));
  const page = await ctx.newPage();
  await bukaTajuk(page);
  await page.locator('#b-main').click();
  await expect(page.locator('#pilih')).toBeVisible();
  await expect(page.locator('.kad-level.semasa')).toHaveAttribute('data-perintah', `mainLevel:${bilangan}`);
  await tangkap(page, B.pilih);
  await page.locator(`[data-perintah="mainLevel:${B.level - 1}"]`).click();
  await expect(page.locator('#hud')).toBeVisible();
  for (const k of kunciPar(bacaLevel(B.level)).slice(0, B.langkah)) await page.keyboard.press(k);
  await tangkap(page, B.fail_level);
  await ctx.close();
});

test('GIF 10 s', async ({ browser }) => {
  const G = C.gif;
  const sementara = mkdtempSync(join(tmpdir(), 'angkat-rumah-shots-'));
  try {
    const ctx = await konteks(browser, T.lebar, T.tinggi, simpananHingga(G.level - 1), sementara);
    const mula = Date.now();
    const page = await ctx.newPage();
    await bukaTajuk(page);
    await page.locator('#b-main').click();
    await page.locator(`[data-perintah="mainLevel:${G.level - 1}"]`).click();
    await expect(page.locator('#hud')).toBeVisible();
    await page.waitForTimeout(G.tunggu_awal_ms);
    // The clip starts a beat before the first move, so the opening frame shows the whole yard.
    const ofset = Math.max(0, (Date.now() - mula - G.tunggu_awal_ms / 2) / 1000);
    for (const k of kunciPar(bacaLevel(G.level))) {
      await page.keyboard.press(k);
      await page.waitForTimeout(G.jeda_kunci_ms);
    }
    await expect(page.locator('#lapisan')).toBeVisible();
    await page.waitForTimeout(G.tunggu_akhir_ms);
    const video = page.video();
    await ctx.close();
    const webm = await video!.path();
    const keluar = join(folder, G.fail);
    let saiz = Infinity;
    for (const c of G.cubaan) {
      const penapis =
        `fps=${c.fps},scale=${c.lebar}:-1:flags=lanczos,split[a][b];` +
        `[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`;
      execFileSync(
        'ffmpeg',
        ['-y', '-v', 'error', '-ss', ofset.toFixed(2), '-t', String(G.saat), '-i', webm, '-filter_complex', penapis, '-loop', '0', keluar],
        { stdio: 'inherit' },
      );
      saiz = statSync(keluar).size;
      if (saiz <= G.had_bait) break;
    }
    expect(saiz, `GIF ${saiz} bait`).toBeLessThanOrEqual(G.had_bait);
  } finally {
    rmSync(sementara, { recursive: true, force: true });
  }
});
