import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import {
  buatGrid,
  buntuPantas,
  jiranKeadaan,
  jiranPantas,
  kerbauMula,
  kunciKeadaan,
  PILIHAN_LALAI,
  samaTapak,
  type Grid,
  type KeadaanCari,
  type Level,
} from '../../src/rules';
import { jalankan, mulaAliran } from '../../src/ui/aliran';
import type { Perintah } from '../../src/ui/input';

// v1.2.1: the fast dead-end search against the reference rules, on every reachable position of the shipped buffalo levels.
// The red team of v1.2.0 found a lost region of 16,094 positions on level 8 that the old 8,000-state budget never proved.

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
const HAD = cfg.penyelesai.had_buntu;
const folder = new URL('../../levels/', import.meta.url);
const LEVELS = readdirSync(folder)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => JSON.parse(readFileSync(new URL(f, folder), 'utf8')) as Level)
  .filter((l) => kerbauMula(l.baris).length > 0);

interface Ruang {
  grid: Grid;
  keadaan: Map<string, KeadaanCari>;
  /** Keys of the states one action away, per state (reference rules). */
  jiran: Map<string, string[]>;
  /** States from which the house can still reach the plot, by a reverse search from every winning position. */
  hidup: Set<string>;
  /** States reached by a push (the only moments the game runs the check). */
  selepasTolak: Set<string>;
}

function bina(level: Level): Ruang {
  const grid = buatGrid(level.baris);
  const awal: KeadaanCari = { tapak: level.mula, kerbau: kerbauMula(level.baris) };
  const keadaan = new Map<string, KeadaanCari>([[kunciKeadaan(awal), awal]]);
  const jiran = new Map<string, string[]>();
  const balik = new Map<string, string[]>();
  const selepasTolak = new Set<string>();
  const q: KeadaanCari[] = [awal];
  for (let i = 0; i < q.length; i++) {
    const s = q[i]!;
    const ks = kunciKeadaan(s);
    const senarai: string[] = [];
    for (const { keadaan: n } of jiranKeadaan(grid, s, PILIHAN_LALAI)) {
      const kn = kunciKeadaan(n);
      senarai.push(kn);
      if (!balik.has(kn)) balik.set(kn, []);
      balik.get(kn)!.push(ks);
      if (JSON.stringify(n.kerbau) !== JSON.stringify(s.kerbau)) selepasTolak.add(kn);
      if (!keadaan.has(kn)) {
        keadaan.set(kn, n);
        q.push(n);
      }
    }
    jiran.set(ks, senarai);
  }
  const hidup = new Set<string>();
  const gq: string[] = [];
  for (const [k, s] of keadaan) if (samaTapak(s.tapak, level.sasaran)) {
    hidup.add(k);
    gq.push(k);
  }
  for (let i = 0; i < gq.length; i++) for (const p of balik.get(gq[i]!) ?? []) if (!hidup.has(p)) {
    hidup.add(p);
    gq.push(p);
  }
  return { grid, keadaan, jiran, hidup, selepasTolak };
}

const RUANG = new Map(LEVELS.map((l) => [l.id, bina(l)]));

describe('fast dead-end search (v1.2.1)', () => {
  it('covers every buffalo level of both parts (v1.3.0: all of part 2 but levels 12, 15 and 20)', () => {
    expect(LEVELS.map((l) => l.id)).toEqual([7, 8, 9, 10, 11, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26]);
  });

  // v1.3.0 has 17 buffalo levels; checking every reachable position takes about 2 s alone and 5 s on a loaded host.
  it('allows exactly the moves the reference rules allow, on every reachable position', { timeout: 60_000 }, () => {
    for (const level of LEVELS) {
      const r = RUANG.get(level.id)!;
      for (const [k, s] of r.keadaan) {
        const pantas = jiranPantas(r.grid, s.tapak, s.kerbau).map(kunciKeadaan).sort();
        expect(pantas, `level ${level.id} ${k}`).toEqual([...r.jiran.get(k)!].sort());
      }
    }
  });

  it('the budget covers every position of every shipped level, so a lost position is always proved', () => {
    for (const level of LEVELS) expect(RUANG.get(level.id)!.keadaan.size).toBeLessThan(HAD);
  });

  it('says lost exactly when no winning position can be reached, on every position a push can lead to', { timeout: 120_000 }, () => {
    for (const level of LEVELS) {
      const r = RUANG.get(level.id)!;
      let buntu = 0;
      for (const k of r.selepasTolak) {
        const s = r.keadaan.get(k)!;
        const jawapan = buntuPantas(r.grid, s.tapak, level.sasaran, s.kerbau, HAD);
        expect(jawapan, `level ${level.id} ${k}`).toBe(!r.hidup.has(k));
        if (jawapan) buntu++;
      }
      // Lost positions exist on every buffalo level except the introduction.
      if (level.id !== 7) expect(buntu).toBeGreaterThan(0);
    }
  });

  it('flags the red team v1.2.0 repro on level 8 at the push, and the start of every level is winnable', () => {
    const P: Record<string, Perintah> = { e: { jenis: 'pusing', arah: 'jam' }, R: { jenis: 'gerak', arah: 'kanan' }, U: { jenis: 'gerak', arah: 'atas' }, D: { jenis: 'gerak', arah: 'bawah' } };
    const semua = readdirSync(folder).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(readFileSync(new URL(f, folder), 'utf8')) as Level);
    let a = mulaAliran(semua, 7, 'main', { hadBuntu: HAD });
    expect(a.keadaan.level.id).toBe(8);
    const r8 = RUANG.get(8)!;
    for (const c of 'eRURRRRRDDD') {
      a = jalankan(a, P[c]!, 0);
      // The flow's warning matches the reference verdict after every step, not only at the end.
      expect(a.buntu, c).toBe(!r8.hidup.has(kunciKeadaan({ tapak: a.keadaan.tapak, kerbau: a.keadaan.kerbau })));
    }
    expect(a.buntu).toBe(true);
    for (const level of LEVELS) {
      const r = RUANG.get(level.id)!;
      expect(buntuPantas(r.grid, level.mula, level.sasaran, kerbauMula(level.baris), HAD)).toBe(false);
    }
  });
});
