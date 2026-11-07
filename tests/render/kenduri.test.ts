import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import { pandangPenuh, separuhHamparan, susunKenduri, type Pandang } from '../../src/render/seni/kenduri';

// Feast layout (PRD §4.4 kad penamat). The canvas covers the screen, so on a phone held upright only a column of the
// 960×540 scene is on screen and the DOM card hides its bottom: the mats with the plates and guests must still sit
// fully in view above the card, and never on the house (reviewer, 7 Nov: on iPhone 13 the card hid every mat).

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
const s = cfg.kanvas.petak;

/** Visible base rect for a CSS viewport in cover mode (`saizPenuh`), with a card of `kad` CSS px over the bottom. */
function pandangUntuk(lebarCss: number, tinggiCss: number, kad: number): Pandang {
  const skala = Math.max(lebarCss / cfg.kanvas.lebar, tinggiCss / cfg.kanvas.tinggi);
  const lebar = lebarCss / skala;
  const tinggi = tinggiCss / skala;
  return { x: (cfg.kanvas.lebar - lebar) / 2, y: (cfg.kanvas.tinggi - tinggi) / 2, lebar, tinggi, tutup: kad / skala };
}

const SKRIN: [string, Pandang][] = [
  ['iPhone 13 potret', pandangUntuk(390, 664, 170)],
  ['telefon 320 px', pandangUntuk(320, 568, 200)],
  ['iPhone 13 landskap', pandangUntuk(844, 390, 160)],
  ['desktop 1440×900', pandangUntuk(1440, 900, 216)],
  ['tablet potret', pandangUntuk(768, 1024, 180)],
  ['tanpa kad', pandangPenuh(cfg)],
];

describe('susunKenduri', () => {
  it.each(SKRIN)('%s: house and every mat with its guests are on screen above the card and clear of each other', (_, p) => {
    const susun = susunKenduri(cfg, p);
    const kiri = p.x;
    const kanan = p.x + p.lebar;
    const bawahKad = p.y + p.tinggi - p.tutup;
    const rumahBawah = susun.rumah.y + susun.rumah.sz * 1.1;
    expect(susun.rumah.y - susun.rumah.sz * 1.1).toBeGreaterThanOrEqual(p.y - 1);
    expect(susun.rumah.x - susun.rumah.sz * 1.96).toBeGreaterThanOrEqual(kiri - 1);
    expect(susun.rumah.x + susun.rumah.sz * 1.96).toBeLessThanOrEqual(kanan + 1);
    expect(susun.tikar.length).toBeGreaterThan(0);
    expect(susun.tikar.reduce((n, t) => n + t.orang, 0)).toBe(cfg.seni.pengusung_tajuk);
    for (const t of susun.tikar) {
      const separuh = separuhHamparan(s, t.f);
      expect(t.y - separuh, 'guests sit below the house').toBeGreaterThanOrEqual(rumahBawah);
      expect(t.y + separuh + 4, 'guests sit above the card').toBeLessThanOrEqual(bawahKad);
      expect(t.x - (t.f * s * 5.2) / 2, 'mat inside the left edge').toBeGreaterThanOrEqual(kiri - 1);
      expect(t.x + (t.f * s * 5.2) / 2, 'mat inside the right edge').toBeLessThanOrEqual(kanan + 1);
      expect(t.f).toBeGreaterThan(0.5);
    }
    // The lower lantern string hangs between the house and the first row of guests.
    const lanternBawah = Math.max(susun.tali.a.y, susun.tali.b.y) + susun.tali.kendur + 16;
    expect(lanternBawah).toBeLessThanOrEqual(Math.min(...susun.tikar.map((t) => t.y - separuhHamparan(s, t.f))));
  });

  it('a portrait column gets one long mat for everyone; a wide screen keeps two mats side by side', () => {
    const potret = susunKenduri(cfg, pandangUntuk(390, 664, 170));
    expect(potret.potret).toBe(true);
    expect(potret.tikar).toHaveLength(1);
    expect(potret.tikar[0]!.f).toBeLessThan(1);
    const lebar = susunKenduri(cfg, pandangUntuk(1440, 900, 216));
    expect(lebar.potret).toBe(false);
    expect(lebar.tikar).toHaveLength(2);
    expect(lebar.tikar[0]!.x).toBeLessThan(lebar.rumah.x);
    expect(lebar.tikar[1]!.x).toBeGreaterThan(lebar.rumah.x);
  });

  it('a card that would hide more than most of the screen is capped so the yard still has room', () => {
    const p = { ...pandangPenuh(cfg), tutup: cfg.kanvas.tinggi * 0.9 };
    const susun = susunKenduri(cfg, p);
    for (const t of susun.tikar) expect(t.y + separuhHamparan(s, t.f)).toBeLessThanOrEqual(cfg.kanvas.tinggi * 0.4 + 4);
  });
});
