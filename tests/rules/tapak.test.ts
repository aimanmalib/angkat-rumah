import { describe, expect, it } from 'vitest';
import {
  gerakTapak,
  kunciTapak,
  petakKaki,
  petakLantai,
  petakTapak,
  pusingTapak,
  saizTapak,
  samaTapak,
  type Tapak,
} from '../../src/rules';

const M: Tapak = { x: 3, y: 2, orientasi: 'mendatar' };
const N: Tapak = { x: 4, y: 1, orientasi: 'menegak' };

const xy = (p: { x: number; y: number }) => `${p.x},${p.y}`;

describe('saizTapak (D2: 4×2)', () => {
  it('is 4 wide and 2 tall when horizontal', () => expect(saizTapak('mendatar')).toEqual({ lebar: 4, tinggi: 2 }));
  it('is 2 wide and 4 tall when vertical', () => expect(saizTapak('menegak')).toEqual({ lebar: 2, tinggi: 4 }));
});

describe('petakTapak', () => {
  it('always covers 8 tiles: 4 feet and 4 floor', () => {
    for (const t of [M, N]) {
      expect(petakTapak(t)).toHaveLength(8);
      expect(petakKaki(t)).toHaveLength(4);
      expect(petakLantai(t)).toHaveLength(4);
    }
  });

  it('horizontal: feet in columns x and x+3, floor in the 2×2 middle', () => {
    expect(petakKaki(M).map(xy).sort()).toEqual(['3,2', '3,3', '6,2', '6,3']);
    expect(petakLantai(M).map(xy).sort()).toEqual(['4,2', '4,3', '5,2', '5,3']);
  });

  it('vertical: feet in rows y and y+3, floor in the 2×2 middle', () => {
    expect(petakKaki(N).map(xy).sort()).toEqual(['4,1', '4,4', '5,1', '5,4']);
    expect(petakLantai(N).map(xy).sort()).toEqual(['4,2', '4,3', '5,2', '5,3']);
  });
});

describe('gerakTapak', () => {
  it('moves one tile and keeps the orientation', () => {
    expect(gerakTapak(M, 'atas')).toEqual({ x: 3, y: 1, orientasi: 'mendatar' });
    expect(gerakTapak(M, 'bawah')).toEqual({ x: 3, y: 3, orientasi: 'mendatar' });
    expect(gerakTapak(M, 'kiri')).toEqual({ x: 2, y: 2, orientasi: 'mendatar' });
    expect(gerakTapak(N, 'kanan')).toEqual({ x: 5, y: 1, orientasi: 'menegak' });
  });

  it('does not mutate its input', () => {
    gerakTapak(M, 'kanan');
    expect(M).toEqual({ x: 3, y: 2, orientasi: 'mendatar' });
  });
});

describe('pusingTapak (PRD §4.2: about the footprint centre)', () => {
  it('horizontal x..x+3, y..y+1 becomes vertical x+1..x+2, y-1..y+2', () => {
    expect(pusingTapak(M)).toEqual({ x: 4, y: 1, orientasi: 'menegak' });
  });

  it('vertical goes back to the same horizontal footprint', () => {
    expect(pusingTapak(N)).toEqual(M);
    expect(pusingTapak(pusingTapak(M))).toEqual(M);
  });

  it('keeps the same 2×2 floor tiles before and after', () => {
    expect(petakLantai(pusingTapak(M)).map(xy).sort()).toEqual(petakLantai(M).map(xy).sort());
  });
});

describe('samaTapak and kunciTapak', () => {
  it('compare position and orientation', () => {
    expect(samaTapak(M, { ...M })).toBe(true);
    expect(samaTapak(M, { ...M, orientasi: 'menegak' })).toBe(false);
    expect(samaTapak(M, { ...M, x: 4 })).toBe(false);
  });

  it('keys differ by orientation', () => {
    expect(kunciTapak(M)).not.toBe(kunciTapak({ ...M, orientasi: 'menegak' }));
    expect(kunciTapak(M)).toBe(kunciTapak({ ...M }));
  });
});
