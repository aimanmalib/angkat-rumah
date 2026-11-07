import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import { blokJiran, susunLukisan } from '../../src/render/seni/susun';
import { campur, lampuMenyala, paletPada, pilih, rawak, teduh } from '../../src/render/seni/warna';
import { buatGrid } from '../../src/rules';

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;

describe('colour maths (PRD §4.4 time of day)', () => {
  it('mixes and clamps', () => {
    expect(campur('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(campur('#102030', '#ffffff', -1)).toBe('#102030');
    expect(campur('#102030', '#ffffff', 2)).toBe('#ffffff');
    expect(teduh('#808080', 1)).toBe('#000000');
    expect(teduh('#808080', -1)).toBe('#ffffff');
  });

  it('time 0 is the morning palette and time 1 the dusk palette from config', () => {
    expect(paletPada(cfg, 0)).toEqual(cfg.palet.pagi);
    expect(paletPada(cfg, 1)).toEqual(cfg.palet.senja);
    const tengah = paletPada(cfg, 0.5);
    expect(tengah.air).toBe(campur(cfg.palet.pagi.air, cfg.palet.senja.air, 0.5));
  });

  it('lamps light only above lampu_mulai', () => {
    expect(lampuMenyala(cfg, cfg.lampu_mulai)).toBe(false);
    expect(lampuMenyala(cfg, cfg.lampu_mulai + 0.01)).toBe(true);
    expect(lampuMenyala(cfg, cfg.seni.masa_hari_tajuk)).toBe(cfg.seni.masa_hari_tajuk > cfg.lampu_mulai);
  });

  it('tile noise is stable and in 0..1; pick stays inside the list', () => {
    expect(rawak(3, 4, 1)).toBe(rawak(3, 4, 1));
    for (let i = 0; i < 50; i++) {
      const r = rawak(i, i * 7, i);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThan(1);
    }
    expect(pilih(['a', 'b'], 0.999)).toBe('b');
    expect(pilih(['a', 'b'], 0)).toBe('a');
  });
});

describe('draw order', () => {
  const grid = buatGrid(['P...HH', '....HH', 'T.....', '......', '....P.']);

  it('groups connected neighbour-house tiles into one block', () => {
    expect(blokJiran(grid)).toEqual([{ x: 4, y: 0, lebar: 2, tinggi: 2 }]);
  });

  it('paints from the top row down, the house after objects on its bottom row', () => {
    const urutan = susunLukisan(grid, { x: 0, y: 3, orientasi: 'mendatar' }).map((l) => `${l.jenis}:${l.bawah}`);
    expect(urutan).toEqual(['objek:0', 'jiran:1', 'objek:2', 'objek:4', 'rumah:4']);
  });

  it('a vertical house ends four rows down', () => {
    const rumah = susunLukisan(grid, { x: 1, y: 0, orientasi: 'menegak' }).find((l) => l.jenis === 'rumah');
    expect(rumah?.bawah).toBe(3);
  });
});

describe('art source rules', () => {
  const folder = new URL('../../src/render/seni/', import.meta.url);
  const fail = readdirSync(folder).filter((f) => f.endsWith('.ts'));

  it('holds no colour literals except black and white for shading (colours live in config)', () => {
    for (const f of fail) {
      const kod = readFileSync(new URL(f, folder), 'utf8');
      const hex = (kod.match(/#[0-9a-f]{3,8}\b/gi) ?? []).filter((h) => !/^#(000000|ffffff)$/i.test(h));
      expect(hex, f).toEqual([]);
      expect(kod, f).not.toMatch(/rgba?\(\s*\d/);
    }
  });

  it('uses no canvas or CSS filters (WebKit crash rule)', () => {
    for (const f of fail) expect(readFileSync(new URL(f, folder), 'utf8'), f).not.toMatch(/\.filter\s*=|shadowBlur|backdrop-filter/);
  });
});
