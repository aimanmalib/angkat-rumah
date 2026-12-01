import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../src/i18n/en.json';
import ms from '../src/i18n/ms.json';
import { laporLevel, semakLevel, type LaporanLevel, type Level } from '../src/rules';

/**
 * PRD D10: the solver is part of `pnpm test`, with the gate for every level from PRD §4.6.
 * A level that fails a gate is redesigned, never the gate loosened.
 */
const FOLDER = new URL('../levels/', import.meta.url);
const CONFIG = JSON.parse(readFileSync(new URL('../public/config/game.json', import.meta.url), 'utf8')) as {
  grid: { lajur_maks: number; baris_maks: number };
  penyelesai: { had_keadaan: number };
};

const fail = readdirSync(FOLDER)
  .filter((f) => /^\d\d-.*\.json$/.test(f))
  .sort();
const levels = fail.map((f) => JSON.parse(readFileSync(new URL(f, FOLDER), 'utf8')) as Level);
const laporan = new Map(levels.map((l) => [l.id, laporLevel(l, CONFIG.penyelesai.had_keadaan)]));

interface Syarat {
  konsep: Level['konsep'];
  masa_hari: number;
  /** [min, max] par. */
  par: [number, number];
  /** Rules the level must need (solver says unsolvable without them). */
  perlu?: (keyof LaporanLevel['bolehTanpa'])[];
  /** Max number of par solutions. */
  penyelesaianMaks?: number;
  /** Exactly this many valid move directions from the start. */
  arahMula?: number;
  /** Minimum states the solver reaches within par depth (v1.1.0 buffalo levels: a real search space, not a corridor). */
  keadaanMin?: number;
}

/** PRD §4.6: concept, solver gate and time of day per level. J5 (v1.0.1) lightened levels 8 to 10 from 0.75, 0.88 and 1
 * to 0.72, 0.75 and 0.78: still dusk with the lamps lit (lampu_mulai 0.7), readable boards. */
const SYARAT: Record<number, Syarat> = {
  1: { konsep: 'gerak', masa_hari: 0, par: [1, 5], arahMula: 1 },
  2: { konsep: 'straddle', masa_hari: 0.1, par: [1, 8], perlu: ['lantaiAtasRendah'] },
  3: { konsep: 'lencong', masa_hari: 0.2, par: [6, 12] },
  4: { konsep: 'pusing', masa_hari: 0.3, par: [1, 12], perlu: ['pusing'] },
  5: { konsep: 'air', masa_hari: 0.45, par: [1, 14], perlu: ['titi'] },
  6: { konsep: 'gabung', masa_hari: 0.55, par: [10, 18], perlu: ['lantaiAtasRendah', 'pusing'] },
  // v1.1.0 (D-53): levels 7 to 10 rebuilt around the sleeping buffalo; the owner opened PRD D15 for this one mechanic.
  7: { konsep: 'kerbau', masa_hari: 0.65, par: [9, 16], perlu: ['tolak'], penyelesaianMaks: 2 },
  // v1.2.0 (D-54): the lane (par 19) comes before the fence maze (par 28), so difficulty rises after the buffalo's first level.
  8: { konsep: 'kerbau', masa_hari: 0.72, par: [16, 32], perlu: ['tolak', 'pusing'], penyelesaianMaks: 3, keadaanMin: 300 },
  9: { konsep: 'kerbau', masa_hari: 0.75, par: [16, 30], perlu: ['tolak', 'lantaiAtasRendah'], penyelesaianMaks: 3, keadaanMin: 300 },
  // The finale combines every rule rather than widening the search: 283 positions within par since the solver stopped
  // counting states one move past par (v1.2.0, D-54); v1.1.0 reported 314 against the 300 aimed for.
  10: { konsep: 'gabung', masa_hari: 0.78, par: [22, 40], perlu: ['tolak', 'pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 3, keadaanMin: 250 },
  // v1.3.0 (D-56): part 2, the second house, levels 11 to 26, morning (0) to dusk (0.78) again. Found by a level search over
  // hand-drawn sketches; each gate holds the par range, the rules the level must need, the number of shortest solutions and,
  // on buffalo levels, the positions within par, so a later edit cannot quietly flatten a level.
  11: { konsep: 'kerbau', masa_hari: 0, par: [14, 23], perlu: ['tolak', 'pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2, keadaanMin: 120 },
  12: { konsep: 'gabung', masa_hari: 0.05, par: [16, 25], perlu: ['pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2 },
  13: { konsep: 'kerbau', masa_hari: 0.1, par: [15, 24], perlu: ['tolak', 'pusing'], penyelesaianMaks: 2, keadaanMin: 240 },
  14: { konsep: 'kerbau', masa_hari: 0.15, par: [16, 25], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 240 },
  15: { konsep: 'gabung', masa_hari: 0.2, par: [12, 19], perlu: ['pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2 },
  16: { konsep: 'kerbau', masa_hari: 0.25, par: [16, 25], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 140 },
  17: { konsep: 'kerbau', masa_hari: 0.3, par: [22, 35], perlu: ['tolak', 'pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2, keadaanMin: 1940 },
  18: { konsep: 'kerbau', masa_hari: 0.35, par: [19, 30], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 3620 },
  19: { konsep: 'kerbau', masa_hari: 0.4, par: [17, 28], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 1050 },
  20: { konsep: 'gabung', masa_hari: 0.45, par: [14, 23], perlu: ['pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2 },
  21: { konsep: 'kerbau', masa_hari: 0.5, par: [17, 28], perlu: ['tolak', 'pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2, keadaanMin: 800 },
  22: { konsep: 'kerbau', masa_hari: 0.55, par: [22, 35], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 2100 },
  23: { konsep: 'kerbau', masa_hari: 0.6, par: [24, 38], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 3290 },
  24: { konsep: 'kerbau', masa_hari: 0.65, par: [20, 32], perlu: ['tolak', 'pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2, keadaanMin: 1680 },
  25: { konsep: 'kerbau', masa_hari: 0.72, par: [30, 48], perlu: ['tolak', 'pusing', 'lantaiAtasRendah'], penyelesaianMaks: 2, keadaanMin: 6100 },
  26: { konsep: 'gabung', masa_hari: 0.78, par: [24, 39], perlu: ['tolak', 'pusing', 'lantaiAtasRendah', 'titi'], penyelesaianMaks: 2, keadaanMin: 970 },
};

/** v1.3.0: the levels come in two parts (config `bahagian`); part 1 keeps the PRD's 180 par limit (8 to 10 minutes). */
const BAHAGIAN_1 = 10;
const PAR_MAKS_BAHAGIAN_1 = 180;
const PAR_MAKS_SEMUA = 600;
const LEVEL_MAKS = 26;

describe('levels/ folder', () => {
  it('has at least L1 to L3 and never more than 26 (PRD §3 said 10; the owner opened part 2 for v1.3.0, D-56)', () => {
    expect(levels.length).toBeGreaterThanOrEqual(3);
    expect(levels.length).toBeLessThanOrEqual(LEVEL_MAKS);
  });

  it('ids run 1..n in file order and file names start with the zero-padded id', () => {
    levels.forEach((l, i) => {
      expect(l.id).toBe(i + 1);
      expect(fail[i]).toMatch(new RegExp(`^${String(l.id).padStart(2, '0')}-`));
    });
  });

  it('part 1 stays within 180 par (PRD §4.6) and the whole game within 600', () => {
    const par = (dari: number, hingga: number): number =>
      [...laporan].filter(([id]) => id >= dari && id <= hingga).reduce((s, [, r]) => s + (r.par ?? 0), 0);
    expect(par(1, BAHAGIAN_1)).toBeLessThanOrEqual(PAR_MAKS_BAHAGIAN_1);
    expect(par(1, LEVEL_MAKS)).toBeLessThanOrEqual(PAR_MAKS_SEMUA);
  });
});

describe.each(levels)('level $id ($nama_kunci)', (level) => {
  const r = laporan.get(level.id)!;

  it('passes semakLevel against the config grid limit', () => {
    expect(semakLevel(level, CONFIG.grid)).toEqual([]);
  });

  it('names a level key present in both languages', () => {
    expect((en as Record<string, string>)[level.nama_kunci]).toBeTruthy();
    expect((ms as Record<string, string>)[level.nama_kunci]).toBeTruthy();
  });

  it('is solvable within the state budget', () => {
    expect(r.terhad).toBe(false);
    expect(r.par).not.toBeNull();
  });

  it('carries the par written by pnpm levels:par', () => {
    expect(level.par).toBe(r.par);
  });

  it('matches the PRD §4.6 concept and time of day', () => {
    const s = SYARAT[level.id];
    expect(s, 'syarat PRD untuk level ini').toBeDefined();
    expect(level.konsep).toBe(s!.konsep);
    expect(level.masa_hari).toBe(s!.masa_hari);
  });

  it('passes its PRD §4.6 solver gate', () => {
    const s = SYARAT[level.id]!;
    expect(r.par).toBeGreaterThanOrEqual(s.par[0]);
    expect(r.par).toBeLessThanOrEqual(s.par[1]);
    for (const peraturan of s.perlu ?? []) expect(r.bolehTanpa[peraturan], `perlu ${peraturan}`).toBe(false);
    if (s.penyelesaianMaks !== undefined) expect(r.bilanganPar).toBeLessThanOrEqual(s.penyelesaianMaks);
    if (s.arahMula !== undefined) expect(r.arahSahMula).toHaveLength(s.arahMula);
    if (s.keadaanMin !== undefined) expect(r.keadaanDicapai).toBeGreaterThanOrEqual(s.keadaanMin);
  });

  it('never strands the player more than 3 steps from a par path (buffalo levels: Undo is the way back)', () => {
    // A push cannot be walked back, so on buffalo levels the way back is unlimited Undo and Restart (D-53).
    if (r.bilanganKerbau > 0) expect(Number.isNaN(r.jarakKembaliMaks)).toBe(true);
    else expect(r.jarakKembaliMaks).toBeLessThanOrEqual(3);
  });
});
