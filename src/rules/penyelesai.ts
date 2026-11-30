import { buatGrid, kerbauMula } from './grid';
import {
  ARAH_SEMUA,
  PERATURAN_PENUH,
  type Aksi,
  type Arah,
  type Grid,
  type Koordinat,
  type Level,
  type Peraturan,
  type Tapak,
} from './jenis';
import { semakAksi, susunKerbau } from './keadaan';
import { tapakSah } from './sah';
import { gerakTapak, kunciTapak, pusingTapak, samaTapak } from './tapak';

/** Solver options. `pusing` false removes rotation moves (PRD §4.2 "boleh selesai tanpa pusing"). */
export interface PilihanPenyelesai {
  peraturan: Peraturan;
  pusing: boolean;
  /** State budget (config `penyelesai.had_keadaan`). The search stops and reports `terhad` when exceeded. */
  hadKeadaan: number;
  /** `false` makes the sleeping buffaloes unmovable, to prove a level needs pushing (v1.1.0). Absent = true. */
  tolak?: boolean;
}

export interface HasilBfs {
  /** Shortest number of actions, or `null` when the goal is unreachable. */
  par: number | null;
  /** Number of distinct shortest state paths (rotations collapse to one edge, since both land on the same tiles). */
  bilanganPar: number;
  /**
   * States within `par` moves of the start; every reachable state when the goal cannot be reached. (Before v1.2.0 this
   * also counted states one move past par that the search touched before it reached the goal.)
   */
  keadaanDicapai: number;
  /** True when the state budget was hit, so `par` may be wrong. */
  terhad: boolean;
  /** Distance from start for every reached state, keyed by `kunciKeadaan` (= `kunciTapak` on levels without buffaloes). */
  jarak: Map<string, number>;
}

export interface LaporanLevel {
  par: number | null;
  bilanganPar: number;
  keadaanDicapai: number;
  terhad: boolean;
  /** Valid move directions from the start footprint (PRD §4.6 L1: exactly one). */
  arahSahMula: Arah[];
  /** Whether the level stays solvable when a rule is switched off (PRD §4.6 gates); `tolak` = buffaloes cannot be pushed. */
  bolehTanpa: { lantaiAtasRendah: boolean; pusing: boolean; titi: boolean; tolak: boolean };
  /**
   * Longest "way back": max over reachable states of the distance to the nearest state on some par path. Not a number
   * on buffalo levels: a push cannot be walked back, so the state graph is directed and Undo is the way back.
   */
  jarakKembaliMaks: number;
  /** Sleeping buffaloes in the level (v1.1.0). */
  bilanganKerbau: number;
}

export const PILIHAN_LALAI: Readonly<PilihanPenyelesai> = Object.freeze({
  peraturan: PERATURAN_PENUH,
  pusing: true,
  hadKeadaan: 50_000,
  tolak: true,
});

/** A search state: the house and where the buffaloes lie (v1.1.0). */
export interface KeadaanCari {
  tapak: Tapak;
  kerbau: readonly Koordinat[];
}

/** Stable key; on levels without buffaloes it equals `kunciTapak`, so older callers keep their keys. */
export function kunciKeadaan(s: KeadaanCari): string {
  if (s.kerbau.length === 0) return kunciTapak(s.tapak);
  return `${kunciTapak(s.tapak)}|${s.kerbau.map((p) => `${p.x},${p.y}`).join(';')}`;
}

function aksiCari(pusing: boolean): Aksi[] {
  const gerak: Aksi[] = ARAH_SEMUA.map((arah) => ({ jenis: 'gerak', arah }));
  return pusing ? [...gerak, { jenis: 'pusing', arah: 'jam' }] : gerak;
}

/** States reachable in one action, with the action (both rotations land on the same tiles, so one is tried). */
export function jiranKeadaan(grid: Grid, s: KeadaanCari, pilihan: PilihanPenyelesai): { aksi: Aksi; keadaan: KeadaanCari }[] {
  const hasil: { aksi: Aksi; keadaan: KeadaanCari }[] = [];
  for (const aksi of aksiCari(pilihan.pusing)) {
    const r = semakAksi(grid, s.tapak, s.kerbau, aksi, pilihan.peraturan, pilihan.tolak !== false);
    if (r.sah) hasil.push({ aksi, keadaan: { tapak: r.tapak, kerbau: r.kerbau } });
  }
  return hasil;
}

/** Distinct neighbouring footprints reachable in one action on a level without buffaloes. */
export function jiran(grid: Grid, t: Tapak, pilihan: PilihanPenyelesai): Tapak[] {
  const hasil: Tapak[] = [];
  for (const arah of ARAH_SEMUA) {
    const s = gerakTapak(t, arah);
    if (tapakSah(grid, s, pilihan.peraturan)) hasil.push(s);
  }
  if (pilihan.pusing) {
    const s = pusingTapak(t);
    if (tapakSah(grid, s, pilihan.peraturan)) hasil.push(s);
  }
  return hasil;
}

/**
 * Breadth-first search over (house, buffaloes) from `mula`; counts shortest paths to any state with the house on
 * `sasaran` (wherever the buffaloes lie). Without buffaloes this is the original search over (x, y, orientation).
 */
export function bfs(
  grid: Grid,
  mula: Tapak,
  sasaran: Tapak,
  pilihan: PilihanPenyelesai = PILIHAN_LALAI,
  kerbau: readonly Koordinat[] = [],
): HasilBfs {
  const awal: KeadaanCari = { tapak: mula, kerbau: susunKerbau(kerbau) };
  const jarak = new Map<string, number>();
  const bilangan = new Map<string, number>();
  const giliran: KeadaanCari[] = [awal];
  jarak.set(kunciKeadaan(awal), 0);
  bilangan.set(kunciKeadaan(awal), 1);
  let terhad = false;
  let par: number | null = null;
  for (let i = 0; i < giliran.length; i++) {
    const s = giliran[i]!;
    const ks = kunciKeadaan(s);
    const d = jarak.get(ks)!;
    if (par !== null && d >= par) break;
    if (samaTapak(s.tapak, sasaran)) {
      par = d;
      continue;
    }
    for (const { keadaan: n } of jiranKeadaan(grid, s, pilihan)) {
      const kn = kunciKeadaan(n);
      const dn = jarak.get(kn);
      if (dn === undefined) {
        if (jarak.size >= pilihan.hadKeadaan) {
          terhad = true;
          continue;
        }
        jarak.set(kn, d + 1);
        bilangan.set(kn, bilangan.get(ks)!);
        giliran.push(n);
      } else if (dn === d + 1) {
        bilangan.set(kn, bilangan.get(kn)! + bilangan.get(ks)!);
      }
    }
  }
  let bilanganPar = 0;
  if (par !== null) {
    // Every goal state at depth `par` was found while expanding depth `par - 1`, so its path count is complete.
    const awalan = kunciTapak(sasaran);
    for (const [k, d] of jarak) if (d === par && (k === awalan || k.startsWith(`${awalan}|`))) bilanganPar += bilangan.get(k) ?? 0;
  }
  let keadaanDicapai = jarak.size;
  if (par !== null) {
    keadaanDicapai = 0;
    for (const d of jarak.values()) if (d <= par) keadaanDicapai++;
  }
  return { par, bilanganPar, keadaanDicapai, terhad, jarak };
}

/** One shortest action sequence from the level start to the goal (forward search; pushes cannot be undone by moving). */
export function jalanPar(level: Level, pilihan: PilihanPenyelesai = PILIHAN_LALAI): Aksi[] | null {
  const grid = buatGrid(level.baris);
  const awal: KeadaanCari = { tapak: level.mula, kerbau: kerbauMula(level.baris) };
  const induk = new Map<string, { dari: string; aksi: Aksi } | null>([[kunciKeadaan(awal), null]]);
  const giliran: KeadaanCari[] = [awal];
  for (let i = 0; i < giliran.length; i++) {
    const s = giliran[i]!;
    const ks = kunciKeadaan(s);
    if (samaTapak(s.tapak, level.sasaran)) {
      const jalan: Aksi[] = [];
      let k = ks;
      for (let e = induk.get(k); e; e = induk.get(k)) {
        jalan.unshift(e.aksi);
        k = e.dari;
      }
      return jalan;
    }
    for (const { aksi, keadaan: n } of jiranKeadaan(grid, s, pilihan)) {
      const kn = kunciKeadaan(n);
      if (induk.has(kn)) continue;
      if (induk.size >= pilihan.hadKeadaan) return null;
      induk.set(kn, { dari: ks, aksi });
      giliran.push(n);
    }
  }
  return null;
}

/** Full BFS from a footprint without a goal: distances to every reachable state. */
function jarakDari(grid: Grid, mula: Tapak, pilihan: PilihanPenyelesai): Map<string, number> {
  return bfs(grid, mula, { x: -99, y: -99, orientasi: 'mendatar' }, pilihan).jarak;
}

/**
 * Max over reachable states of the distance to the nearest state lying on a par path
 * (a state is on a par path when dist(start, s) + dist(s, goal) = par). Moves are reversible, so the
 * state graph is undirected and a multi-source BFS from the par-path states gives the answer.
 */
export function jarakKembali(grid: Grid, mula: Tapak, sasaran: Tapak, pilihan: PilihanPenyelesai = PILIHAN_LALAI): number {
  const dariMula = jarakDari(grid, mula, pilihan);
  const dariSasaran = jarakDari(grid, sasaran, pilihan);
  const par = dariMula.get(kunciTapak(sasaran));
  if (par === undefined) return Number.POSITIVE_INFINITY;
  const semua = new Map<string, Tapak>();
  const giliran: Tapak[] = [];
  const jarak = new Map<string, number>();
  for (const k of dariMula.keys()) {
    const [x, y, o] = k.split(',');
    const t: Tapak = { x: Number(x), y: Number(y), orientasi: o === 'm' ? 'mendatar' : 'menegak' };
    semua.set(k, t);
    if ((dariMula.get(k) ?? 0) + (dariSasaran.get(k) ?? Number.POSITIVE_INFINITY) === par) {
      jarak.set(k, 0);
      giliran.push(t);
    }
  }
  let maks = 0;
  for (let i = 0; i < giliran.length; i++) {
    const t = giliran[i]!;
    const d = jarak.get(kunciTapak(t))!;
    for (const s of jiran(grid, t, pilihan)) {
      const k = kunciTapak(s);
      if (jarak.has(k)) continue;
      jarak.set(k, d + 1);
      maks = Math.max(maks, d + 1);
      giliran.push(s);
    }
  }
  if (jarak.size < semua.size) return Number.POSITIVE_INFINITY;
  return maks;
}

/** Everything the level gates in PRD §4.6 need, from one level object. */
export function laporLevel(level: Level, hadKeadaan = PILIHAN_LALAI.hadKeadaan): LaporanLevel {
  const grid = buatGrid(level.baris);
  const kerbau = kerbauMula(level.baris);
  const penuh: PilihanPenyelesai = { ...PILIHAN_LALAI, hadKeadaan };
  const utama = bfs(grid, level.mula, level.sasaran, penuh, kerbau);
  const tanpa = (peraturan: Partial<Peraturan>, pusing = true, tolak = true): boolean =>
    bfs(grid, level.mula, level.sasaran, { ...penuh, pusing, tolak, peraturan: { ...PERATURAN_PENUH, ...peraturan } }, kerbau).par !==
    null;
  return {
    par: utama.par,
    bilanganPar: utama.bilanganPar,
    keadaanDicapai: utama.keadaanDicapai,
    terhad: utama.terhad,
    arahSahMula: ARAH_SEMUA.filter((a) => semakAksi(grid, level.mula, kerbau, { jenis: 'gerak', arah: a }).sah),
    bolehTanpa: {
      lantaiAtasRendah: tanpa({ lantaiAtasRendah: false }),
      pusing: tanpa({}, false),
      titi: tanpa({ titi: false }),
      tolak: kerbau.length ? tanpa({}, true, false) : true,
    },
    jarakKembaliMaks: kerbau.length ? Number.NaN : jarakKembali(grid, level.mula, level.sasaran, penuh),
    bilanganKerbau: kerbau.length,
  };
}
