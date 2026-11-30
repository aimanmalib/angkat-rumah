import { describe, expect, it } from 'vitest';
import {
  bolehUndo,
  cubaAksi,
  cubaGerak,
  cubaPusing,
  mulaKeadaan,
  mulaSemula,
  sudahMenang,
  tapakSelepas,
  undo,
  buatGrid,
  jalanPar,
  laporLevel,
  semakAksi,
  type Level,
} from '../../src/rules';

/** A corridor two tiles tall with a fence post at the right end; rotation is impossible inside it. */
const LEVEL: Level = {
  id: 99,
  nama_kunci: 'ujian',
  baris: ['########', '#S.....#', '#......#', '########'],
  mula: { x: 1, y: 1, orientasi: 'mendatar' },
  sasaran: { x: 3, y: 1, orientasi: 'mendatar' },
  par: 2,
  konsep: 'gerak',
  masa_hari: 0,
};

/** Open ground so rotation is possible. */
const LAPANG: Level = {
  ...LEVEL,
  baris: ['........', '.S......', '........', '........', '........'],
  mula: { x: 1, y: 1, orientasi: 'mendatar' },
  sasaran: { x: 2, y: 0, orientasi: 'menegak' },
  par: 1,
};

describe('mulaKeadaan', () => {
  it('starts at the level start with zero steps and empty history', () => {
    const k = mulaKeadaan(LEVEL);
    expect(k.tapak).toEqual(LEVEL.mula);
    expect(k.langkah).toBe(0);
    expect(k.sejarah).toEqual([]);
    expect(bolehUndo(k)).toBe(false);
    expect(sudahMenang(k)).toBe(false);
  });
});

describe('cubaGerak', () => {
  it('moves and counts one step', () => {
    const k = cubaGerak(mulaKeadaan(LEVEL), 'kanan');
    expect(k?.tapak).toEqual({ x: 2, y: 1, orientasi: 'mendatar' });
    expect(k?.langkah).toBe(1);
  });

  it('returns null on an invalid move and leaves the old state untouched', () => {
    const k0 = mulaKeadaan(LEVEL);
    expect(cubaGerak(k0, 'atas')).toBeNull();
    expect(cubaGerak(k0, 'kiri')).toBeNull();
    expect(k0.tapak).toEqual(LEVEL.mula);
    expect(k0.langkah).toBe(0);
  });

  it('does not mutate the previous state when it succeeds', () => {
    const k0 = mulaKeadaan(LEVEL);
    const k1 = cubaGerak(k0, 'kanan')!;
    expect(k0.langkah).toBe(0);
    expect(k0.sejarah).toEqual([]);
    expect(k1.sejarah).toEqual([LEVEL.mula]);
  });
});

describe('cubaPusing', () => {
  it('counts one step for either direction and lands on the same tiles', () => {
    const k0 = mulaKeadaan(LAPANG);
    const jam = cubaPusing(k0, 'jam');
    const lawan = cubaPusing(k0, 'lawan');
    expect(jam?.tapak).toEqual({ x: 2, y: 0, orientasi: 'menegak' });
    expect(lawan?.tapak).toEqual(jam?.tapak);
    expect(jam?.langkah).toBe(1);
  });

  it('is refused when the destination footprint leaves the grid or hits a wall', () => {
    expect(cubaPusing(mulaKeadaan(LEVEL), 'jam')).toBeNull();
  });

  it('tapakSelepas previews both action kinds without validation', () => {
    expect(tapakSelepas(LEVEL.mula, { jenis: 'gerak', arah: 'atas' })).toEqual({ x: 1, y: 0, orientasi: 'mendatar' });
    expect(tapakSelepas(LEVEL.mula, { jenis: 'pusing', arah: 'lawan' })).toEqual({ x: 2, y: 0, orientasi: 'menegak' });
  });
});

describe('undo (unlimited, PRD §4.2)', () => {
  it('restores the previous footprint and step count', () => {
    const k2 = cubaGerak(cubaGerak(mulaKeadaan(LEVEL), 'kanan')!, 'kanan')!;
    const k1 = undo(k2);
    expect(k1.tapak).toEqual({ x: 2, y: 1, orientasi: 'mendatar' });
    expect(k1.langkah).toBe(1);
    expect(undo(k1).tapak).toEqual(LEVEL.mula);
    expect(undo(k1).langkah).toBe(0);
  });

  it('is a no-op at the start', () => {
    const k0 = mulaKeadaan(LEVEL);
    expect(undo(k0)).toBe(k0);
  });

  it('undoes a rotation too', () => {
    const k1 = cubaPusing(mulaKeadaan(LAPANG), 'jam')!;
    expect(undo(k1).tapak).toEqual(LAPANG.mula);
  });

  it('can undo all the way after a long walk', () => {
    let k = mulaKeadaan(LEVEL);
    for (let i = 0; i < 2; i++) k = cubaGerak(k, 'kanan')!;
    for (let i = 0; i < 2; i++) k = cubaGerak(k, 'kiri')!;
    expect(k.langkah).toBe(4);
    for (let i = 0; i < 4; i++) k = undo(k);
    expect(k.langkah).toBe(0);
    expect(bolehUndo(k)).toBe(false);
  });
});

describe('mulaSemula and sudahMenang', () => {
  it('restart resets position and steps and counts restarts (D7)', () => {
    const k = mulaSemula(cubaGerak(mulaKeadaan(LEVEL), 'kanan')!);
    expect(k.tapak).toEqual(LEVEL.mula);
    expect(k.langkah).toBe(0);
    expect(k.mulaSemula).toBe(1);
    expect(mulaSemula(k).mulaSemula).toBe(2);
  });

  it('wins when the footprint equals the goal, and not after moving away', () => {
    const k2 = cubaGerak(cubaGerak(mulaKeadaan(LEVEL), 'kanan')!, 'kanan')!;
    expect(sudahMenang(k2)).toBe(true);
    expect(sudahMenang(cubaGerak(k2, 'kiri')!)).toBe(false);
  });

  it('wins through a rotation onto a vertical goal', () => {
    expect(sudahMenang(cubaAksi(mulaKeadaan(LAPANG), { jenis: 'pusing', arah: 'jam' })!)).toBe(true);
  });
});

/**
 * v1.1.0 sleeping buffalo. Open ground; the house starts horizontal at (1,1), carriers in columns 1 and 4.
 * `K` at (5,1) sits right in front of the right-hand carriers.
 */
const KERBAU: Level = {
  ...LEVEL,
  baris: ['..........', '.S...K....', '..........', '..........', '..........'],
  mula: { x: 1, y: 1, orientasi: 'mendatar' },
  sasaran: { x: 4, y: 1, orientasi: 'mendatar' },
  par: 3,
  konsep: 'kerbau',
};

describe('sleeping buffalo (v1.1.0)', () => {
  it('starts where K is, on ground', () => {
    const k = mulaKeadaan(KERBAU);
    expect(k.kerbau).toEqual([{ x: 5, y: 1 }]);
    expect(k.grid.baris[1]![5]).toBe('.');
  });

  it('a carrier walking into it pushes it one tile on', () => {
    const k = cubaGerak(mulaKeadaan(KERBAU), 'kanan');
    expect(k?.tapak).toEqual({ x: 2, y: 1, orientasi: 'mendatar' });
    expect(k?.kerbau).toEqual([{ x: 6, y: 1 }]);
  });

  it('undo puts the buffalo back', () => {
    const k0 = mulaKeadaan(KERBAU);
    const k1 = cubaGerak(k0, 'kanan')!;
    const k2 = undo(k1);
    expect(k2.tapak).toEqual(k0.tapak);
    expect(k2.kerbau).toEqual(k0.kerbau);
    expect(k2.langkah).toBe(0);
  });

  it('refuses a push into anything but open ground, and marks the buffalo', () => {
    const pagar: Level = { ...KERBAU, baris: ['..........', '.S...Kf...', '..........', '..........', '..........'] };
    const r = semakAksi(buatGrid(pagar.baris), pagar.mula, [{ x: 5, y: 1 }], { jenis: 'gerak', arah: 'kanan' });
    expect(r.sah).toBe(false);
    expect(r.petakSalah).toEqual([{ x: 5, y: 1 }]);
    expect(cubaGerak(mulaKeadaan(pagar), 'kanan')).toBeNull();
  });

  it('refuses a push into another buffalo (no chains)', () => {
    const dua: Level = { ...KERBAU, baris: ['..........', '.S...KK...', '..........', '..........', '..........'] };
    expect(cubaGerak(mulaKeadaan(dua), 'kanan')).toBeNull();
  });

  it('the floor cannot pass over a buffalo', () => {
    // The house covers rows 1-2; moving down, floor tile (2,3) of the new row 3 would land on the buffalo.
    const bawah: Level = { ...KERBAU, baris: ['..........', '.S........', '..........', '..K.......', '..........'] };
    const r = semakAksi(buatGrid(bawah.baris), bawah.mula, [{ x: 2, y: 3 }], { jenis: 'gerak', arah: 'bawah' });
    expect(r.sah).toBe(false);
    expect(r.petakSalah).toEqual([{ x: 2, y: 3 }]);
  });

  it('a carrier stepping down onto a buffalo pushes it down', () => {
    // Carrier column x = 1 steps from rows 1-2 to rows 2-3 and meets the buffalo at (1,3), which moves to (1,4).
    const bawah: Level = { ...KERBAU, baris: ['..........', '.S........', '..........', '.K........', '..........'] };
    const k = cubaGerak(mulaKeadaan(bawah), 'bawah');
    expect(k?.kerbau).toEqual([{ x: 1, y: 4 }]);
  });

  it('a turn that lands on a buffalo is refused', () => {
    // Turning (1,1) horizontal gives columns 2-3, rows 0-3 vertical; a buffalo at (2,3) is in the way.
    const pusing: Level = { ...KERBAU, baris: ['..........', '.S........', '..........', '..K.......', '..........'] };
    expect(cubaPusing(mulaKeadaan(pusing), 'jam')).toBeNull();
    const r = semakAksi(buatGrid(pusing.baris), pusing.mula, [{ x: 2, y: 3 }], { jenis: 'pusing', arah: 'jam' });
    expect(r.petakSalah).toEqual([{ x: 2, y: 3 }]);
  });

  it('the solver searches house and buffalo together, and can prove a push is needed', () => {
    // A lane: the only way to the goal is to push the buffalo along it.
    const lorong: Level = {
      ...KERBAU,
      baris: ['##########', '#S...K...#', '#........#', '##########'],
      mula: { x: 1, y: 1, orientasi: 'mendatar' },
      sasaran: { x: 4, y: 1, orientasi: 'mendatar' },
    };
    const r = laporLevel(lorong);
    expect(r.par).toBe(3);
    expect(r.bilanganKerbau).toBe(1);
    expect(r.bolehTanpa.tolak).toBe(false);
    expect(Number.isNaN(r.jarakKembaliMaks)).toBe(true);
    expect(jalanPar(lorong)).toEqual([
      { jenis: 'gerak', arah: 'kanan' },
      { jenis: 'gerak', arah: 'kanan' },
      { jenis: 'gerak', arah: 'kanan' },
    ]);
  });
});
