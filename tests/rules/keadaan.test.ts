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
