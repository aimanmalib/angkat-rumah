import { buatGrid } from './grid';
import { ARAH_SEMUA, PERATURAN_PENUH, type Arah, type Grid, type Level, type Peraturan, type Tapak } from './jenis';
import { tapakSah } from './sah';
import { gerakTapak, kunciTapak, pusingTapak, samaTapak } from './tapak';

/** Solver options. `pusing` false removes rotation moves (PRD §4.2 "boleh selesai tanpa pusing"). */
export interface PilihanPenyelesai {
  peraturan: Peraturan;
  pusing: boolean;
  /** State budget (config `penyelesai.had_keadaan`). The search stops and reports `terhad` when exceeded. */
  hadKeadaan: number;
}

export interface HasilBfs {
  /** Shortest number of actions, or `null` when the goal is unreachable. */
  par: number | null;
  /** Number of distinct shortest state paths (rotations collapse to one edge, since both land on the same tiles). */
  bilanganPar: number;
  keadaanDicapai: number;
  /** True when the state budget was hit, so `par` may be wrong. */
  terhad: boolean;
  /** Distance from start for every reached footprint, keyed by `kunciTapak`. */
  jarak: Map<string, number>;
}

export interface LaporanLevel {
  par: number | null;
  bilanganPar: number;
  keadaanDicapai: number;
  terhad: boolean;
  /** Valid move directions from the start footprint (PRD §4.6 L1: exactly one). */
  arahSahMula: Arah[];
  /** Whether the level stays solvable when a rule is switched off (PRD §4.6 gates). */
  bolehTanpa: { lantaiAtasRendah: boolean; pusing: boolean; titi: boolean };
  /** Longest "way back": max over reachable states of the distance to the nearest state on some par path. */
  jarakKembaliMaks: number;
}

export const PILIHAN_LALAI: Readonly<PilihanPenyelesai> = Object.freeze({
  peraturan: PERATURAN_PENUH,
  pusing: true,
  hadKeadaan: 50_000,
});

/** Distinct neighbouring footprints reachable in one action. */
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

/** Breadth-first search over (x, y, orientation) from `mula`; counts shortest paths to `sasaran`. */
export function bfs(grid: Grid, mula: Tapak, sasaran: Tapak, pilihan: PilihanPenyelesai = PILIHAN_LALAI): HasilBfs {
  const jarak = new Map<string, number>();
  const bilangan = new Map<string, number>();
  const giliran: Tapak[] = [mula];
  jarak.set(kunciTapak(mula), 0);
  bilangan.set(kunciTapak(mula), 1);
  let terhad = false;
  let par: number | null = null;
  for (let i = 0; i < giliran.length; i++) {
    const t = giliran[i]!;
    const d = jarak.get(kunciTapak(t))!;
    if (par !== null && d >= par) break;
    if (samaTapak(t, sasaran)) {
      par = d;
      continue;
    }
    for (const s of jiran(grid, t, pilihan)) {
      const k = kunciTapak(s);
      const ds = jarak.get(k);
      if (ds === undefined) {
        if (jarak.size >= pilihan.hadKeadaan) {
          terhad = true;
          continue;
        }
        jarak.set(k, d + 1);
        bilangan.set(k, bilangan.get(kunciTapak(t))!);
        giliran.push(s);
      } else if (ds === d + 1) {
        bilangan.set(k, bilangan.get(k)! + bilangan.get(kunciTapak(t))!);
      }
    }
  }
  const bilanganPar = par === null ? 0 : (bilangan.get(kunciTapak(sasaran)) ?? 0);
  return { par, bilanganPar, keadaanDicapai: jarak.size, terhad, jarak };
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
  const penuh: PilihanPenyelesai = { ...PILIHAN_LALAI, hadKeadaan };
  const utama = bfs(grid, level.mula, level.sasaran, penuh);
  const tanpa = (peraturan: Partial<Peraturan>, pusing = true): boolean =>
    bfs(grid, level.mula, level.sasaran, { ...penuh, pusing, peraturan: { ...PERATURAN_PENUH, ...peraturan } }).par !== null;
  return {
    par: utama.par,
    bilanganPar: utama.bilanganPar,
    keadaanDicapai: utama.keadaanDicapai,
    terhad: utama.terhad,
    arahSahMula: ARAH_SEMUA.filter((a) => tapakSah(grid, gerakTapak(level.mula, a))),
    bolehTanpa: {
      lantaiAtasRendah: tanpa({ lantaiAtasRendah: false }),
      pusing: tanpa({}, false),
      titi: tanpa({ titi: false }),
    },
    jarakKembaliMaks: jarakKembali(grid, level.mula, level.sasaran, penuh),
  };
}
