import { describe, expect, it } from 'vitest';
import {
  buatGrid,
  cariPetak,
  kakiBoleh,
  lantaiBoleh,
  lantaiDiAtas,
  petakDi,
  semakTapak,
  tapakSah,
  type Peraturan,
  type Tapak,
} from '../../src/rules';

const TANPA_STRADDLE: Peraturan = { lantaiAtasRendah: false, titi: true };
const TANPA_TITI: Peraturan = { lantaiAtasRendah: true, titi: false };

describe('buatGrid and petakDi', () => {
  it('parses rows and reads tiles; outside the grid is undefined', () => {
    const g = buatGrid(['.#.', 'f~=']);
    expect(g).toMatchObject({ lebar: 3, tinggi: 2 });
    expect(petakDi(g, { x: 1, y: 0 })).toBe('#');
    expect(petakDi(g, { x: 2, y: 1 })).toBe('=');
    expect(petakDi(g, { x: 3, y: 0 })).toBeUndefined();
    expect(petakDi(g, { x: 0, y: -1 })).toBeUndefined();
  });

  it('rejects ragged rows, unknown characters and empty grids', () => {
    expect(() => buatGrid(['...', '..'])).toThrow(/panjang/);
    expect(() => buatGrid(['..x'])).toThrow(/'x'/);
    expect(() => buatGrid([])).toThrow(/kosong/);
  });

  it('cariPetak finds every occurrence', () => {
    expect(cariPetak(buatGrid(['c.c', '..c']), 'c')).toEqual([
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
    ]);
  });
});

describe('kakiBoleh (feet)', () => {
  it('stand on ground, anchors and bridges', () => {
    for (const a of ['.', 'S', 'G', '=']) expect(kakiBoleh(a), a).toBe(true);
  });
  it('never on tall tiles, low tiles or water', () => {
    for (const a of ['#', 'P', 'T', 'H', 'f', 'c', 'b', '~']) expect(kakiBoleh(a), a).toBe(false);
  });
  it('treat a bridge as water when the bridge rule is off', () => {
    expect(kakiBoleh('=', TANPA_TITI)).toBe(false);
  });
  it('cannot stand outside the grid', () => expect(kakiBoleh(undefined)).toBe(false));
});

describe('lantaiBoleh (floor-only tiles)', () => {
  it('may sit above ground, low tiles, water and bridges', () => {
    for (const a of ['.', 'S', 'G', '=', 'f', 'c', 'b', '~']) expect(lantaiBoleh(a), a).toBe(true);
  });
  it('never above tall tiles or outside the grid', () => {
    for (const a of ['#', 'P', 'T', 'H']) expect(lantaiBoleh(a), a).toBe(false);
    expect(lantaiBoleh(undefined)).toBe(false);
  });
  it('is blocked by low tiles and water when the straddle rule is off', () => {
    for (const a of ['f', 'c', 'b', '~']) expect(lantaiBoleh(a, TANPA_STRADDLE), a).toBe(false);
    expect(lantaiBoleh('=', TANPA_STRADDLE)).toBe(true);
  });
});

/** 8×4 ground with one special tile at (2,1) inside a horizontal footprint at (1,1): column 2 is floor. */
function gridDengan(aksara: string, x: number): ReturnType<typeof buatGrid> {
  const baris = ['........', '........', '........', '........'].map((b) => b.split(''));
  baris[1]![x] = aksara;
  return buatGrid(baris.map((b) => b.join('')));
}
const RUMAH: Tapak = { x: 1, y: 1, orientasi: 'mendatar' };

describe('semakTapak (PRD §4.2)', () => {
  it('accepts a footprint on plain ground', () => {
    expect(semakTapak(gridDengan('.', 2), RUMAH)).toEqual({ sah: true, petakSalah: [] });
  });

  it('rejects any footprint tile outside the grid', () => {
    const g = buatGrid(['....', '....']);
    expect(tapakSah(g, { x: 1, y: 0, orientasi: 'mendatar' })).toBe(false);
    expect(tapakSah(g, { x: 0, y: -1, orientasi: 'mendatar' })).toBe(false);
    expect(semakTapak(g, { x: 0, y: 1, orientasi: 'mendatar' }).petakSalah).toHaveLength(4);
  });

  it('rejects a tall tile under the floor and under a foot', () => {
    for (const a of ['#', 'P', 'T', 'H']) {
      expect(tapakSah(gridDengan(a, 2), RUMAH), `${a} lantai`).toBe(false);
      expect(tapakSah(gridDengan(a, 1), RUMAH), `${a} kaki`).toBe(false);
    }
  });

  it('allows fence, chicken, bush and water under the floor only', () => {
    for (const a of ['f', 'c', 'b', '~']) {
      expect(tapakSah(gridDengan(a, 2), RUMAH), `${a} lantai`).toBe(true);
      expect(tapakSah(gridDengan(a, 3), RUMAH), `${a} lantai`).toBe(true);
      expect(tapakSah(gridDengan(a, 1), RUMAH), `${a} kaki kiri`).toBe(false);
      expect(tapakSah(gridDengan(a, 4), RUMAH), `${a} kaki kanan`).toBe(false);
    }
  });

  it('allows a bridge under feet and floor', () => {
    expect(tapakSah(gridDengan('=', 1), RUMAH)).toBe(true);
    expect(tapakSah(gridDengan('=', 2), RUMAH)).toBe(true);
  });

  it('reports exactly the offending tiles', () => {
    const g = buatGrid(['........', '.c..#...', '........', '........']);
    expect(semakTapak(g, RUMAH).petakSalah).toEqual([
      { x: 1, y: 1 },
      { x: 4, y: 1 },
    ]);
  });

  it('applies the vertical foot layout (rows y and y+3)', () => {
    const g = buatGrid(['....', '.f..', '....', '....', '.f..']);
    expect(tapakSah(g, { x: 0, y: 0, orientasi: 'menegak' })).toBe(true);
    expect(tapakSah(g, { x: 0, y: 1, orientasi: 'menegak' })).toBe(false);
  });

  it('honours switched-off rules for the solver gates', () => {
    expect(tapakSah(gridDengan('f', 2), RUMAH, TANPA_STRADDLE)).toBe(false);
    expect(tapakSah(gridDengan('=', 1), RUMAH, TANPA_TITI)).toBe(false);
    expect(tapakSah(gridDengan('=', 2), RUMAH, TANPA_TITI)).toBe(true);
  });
});

describe('lantaiDiAtas', () => {
  it('lists chickens under the floor, not under feet', () => {
    const g = buatGrid(['........', 'cc.c....', '........', '........']);
    expect(lantaiDiAtas(g, { x: 1, y: 1, orientasi: 'mendatar' }, 'c')).toEqual([{ x: 3, y: 1 }]);
    expect(lantaiDiAtas(g, { x: 1, y: 2, orientasi: 'mendatar' }, 'c')).toEqual([]);
  });
});
