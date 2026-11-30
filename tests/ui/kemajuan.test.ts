import { describe, expect, it } from 'vitest';
import type { Level } from '../../src/rules';
import { catatLangkau, catatSelesai, dibuka, indeksSemasa, KEMAJUAN_KOSONG, semuaSelesai, sudahDilangkau, sudahSelesai } from '../../src/ui/kemajuan';

const level = (id: number): Level => ({ id, nama_kunci: `level.${id}.nama`, baris: ['S.G...', '......', '..#...'], mula: { x: 0, y: 0, orientasi: 'mendatar' }, sasaran: { x: 2, y: 0, orientasi: 'mendatar' }, par: 1, konsep: 'gerak', masa_hari: 0 });
const LEVELS = [level(1), level(2), level(3)];

describe('progress (D7 sequential unlock, D14)', () => {
  it('only the first level is open at the start; the current level is the first', () => {
    expect(LEVELS.map((_, i) => dibuka(KEMAJUAN_KOSONG, LEVELS, i))).toEqual([true, false, false]);
    expect(indeksSemasa(KEMAJUAN_KOSONG, LEVELS)).toBe(0);
    expect(dibuka(KEMAJUAN_KOSONG, LEVELS, 3)).toBe(false);
  });

  it('with every level open (v1.2.0) any level can start, and the current level is still the first unfinished one', () => {
    expect(LEVELS.map((_, i) => dibuka(KEMAJUAN_KOSONG, LEVELS, i, true))).toEqual([true, true, true]);
    expect(dibuka(KEMAJUAN_KOSONG, LEVELS, 3, true)).toBe(false);
    expect(indeksSemasa(catatSelesai(KEMAJUAN_KOSONG, 3, 2), LEVELS)).toBe(0);
  });

  it('a finish or a skip opens the next level', () => {
    const selesai = catatSelesai(KEMAJUAN_KOSONG, 1, 5);
    expect(dibuka(selesai, LEVELS, 1)).toBe(true);
    expect(indeksSemasa(selesai, LEVELS)).toBe(1);
    const langkau = catatLangkau(selesai, 2);
    expect(dibuka(langkau, LEVELS, 2)).toBe(true);
    expect(sudahDilangkau(langkau, 2)).toBe(true);
    expect(indeksSemasa(langkau, LEVELS)).toBe(1);
  });

  it('keeps the best step count and drops the skip once the level is finished', () => {
    const k = catatSelesai(catatSelesai(catatLangkau(KEMAJUAN_KOSONG, 1), 1, 7), 1, 9);
    expect(k.selesai).toEqual({ '1': 7 });
    expect(k.dilangkau).toEqual([]);
    expect(sudahSelesai(k, 1)).toBe(true);
    expect(catatLangkau(k, 1)).toBe(k);
  });

  it('everything done points at the last level', () => {
    const k = LEVELS.reduce((m, l) => catatSelesai(m, l.id, 1), KEMAJUAN_KOSONG);
    expect(semuaSelesai(k, LEVELS)).toBe(true);
    expect(semuaSelesai(KEMAJUAN_KOSONG, LEVELS)).toBe(false);
    expect(indeksSemasa(k, LEVELS)).toBe(2);
  });
});
