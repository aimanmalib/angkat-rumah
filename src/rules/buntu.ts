import { ARAH_SEMUA, PERATURAN_PENUH, PETAK_TANAH, type Grid, type Koordinat, type Tapak } from './jenis';
import { tapakSah } from './sah';
import { DELTA_ARAH, gerakTapak, petakTapak, pusingTapak } from './tapak';

/**
 * Fast dead-end search (v1.2.1): can the house still reach `sasaran` from where it stands, with the sleeping buffaloes where
 * they lie? The same rules as `semakAksi` (moves push a buffalo under a leg one tile on; floor tiles and turns are refused
 * on a buffalo), compiled per grid into integer tables, so the largest lost region of a shipped level (16,094 positions on
 * level 8) is searched in milliseconds. The v1.2.0 check used the general solver with an 8,000-state budget, which could
 * neither prove that region lost nor search it without freezing the push (red team v1.2.0). Checked move for move against
 * `jiranKeadaan` on every reachable position of the shipped buffalo levels (tests/rules/buntu.test.ts).
 */

interface Jadual {
  lebar: number;
  bilPetak: number;
  bilRumah: number;
  /** Per house state and action (4 moves in `ARAH_SEMUA` order, then a turn): the next house state, or -1. */
  seterusnya: Int32Array;
  /** Per house state and tile: 0 = not under the house, 1 = floor, 2 = leg. */
  jejak: Uint8Array;
  /** Per tile: open ground a buffalo may be pushed onto. */
  tanah: Uint8Array;
}

const TURUT = 4; // action index of the turn
const DX = [...ARAH_SEMUA.map((a) => DELTA_ARAH[a].x), 0];
const DY = [...ARAH_SEMUA.map((a) => DELTA_ARAH[a].y), 0];
const cache = new WeakMap<Grid, Jadual>();

function indeksRumah(lebar: number, tinggi: number, t: Tapak): number {
  if (t.x < 0 || t.y < 0 || t.x >= lebar || t.y >= tinggi) return -1;
  return ((t.y * lebar + t.x) << 1) | (t.orientasi === 'menegak' ? 1 : 0);
}

function rumahDari(lebar: number, h: number): Tapak {
  const petak = h >> 1;
  return { x: petak % lebar, y: Math.floor(petak / lebar), orientasi: h & 1 ? 'menegak' : 'mendatar' };
}

function jadualUntuk(grid: Grid): Jadual {
  const ada = cache.get(grid);
  if (ada) return ada;
  const { lebar, tinggi } = grid;
  const bilPetak = lebar * tinggi;
  const bilRumah = bilPetak * 2;
  const sah = new Uint8Array(bilRumah);
  const jejak = new Uint8Array(bilRumah * bilPetak);
  for (let h = 0; h < bilRumah; h++) {
    const t = rumahDari(lebar, h);
    if (!tapakSah(grid, t, PERATURAN_PENUH)) continue;
    sah[h] = 1;
    for (const p of petakTapak(t)) jejak[h * bilPetak + p.y * lebar + p.x] = p.kaki ? 2 : 1;
  }
  const seterusnya = new Int32Array(bilRumah * 5).fill(-1);
  for (let h = 0; h < bilRumah; h++) {
    if (!sah[h]) continue;
    const t = rumahDari(lebar, h);
    for (let a = 0; a < 5; a++) {
      const n = indeksRumah(lebar, tinggi, a === TURUT ? pusingTapak(t) : gerakTapak(t, ARAH_SEMUA[a]!));
      if (n >= 0 && sah[n]) seterusnya[h * 5 + a] = n;
    }
  }
  const tanah = new Uint8Array(bilPetak);
  for (let y = 0; y < tinggi; y++) for (let x = 0; x < lebar; x++) tanah[y * lebar + x] = PETAK_TANAH.has(grid.baris[y]![x]!) ? 1 : 0;
  const jadual: Jadual = { lebar, bilPetak, bilRumah, seterusnya, jejak, tanah };
  cache.set(grid, jadual);
  return jadual;
}

/**
 * The state one action leads to, or null when the action is refused: `kerbau` holds tile indices in ascending order (the
 * order `susunKerbau` gives), and the result keeps that order. Shared by the search and its test.
 */
function langkah(j: Jadual, h: number, kerbau: readonly number[], a: number): { h: number; kerbau: number[] } | null {
  const h2 = j.seterusnya[h * 5 + a]!;
  if (h2 < 0) return null;
  const asas = h2 * j.bilPetak;
  let baru: number[] | null = null;
  for (let i = 0; i < kerbau.length; i++) {
    const c = kerbau[i]!;
    const jenis = j.jejak[asas + c]!;
    if (jenis === 0) continue;
    if (jenis === 1 || a === TURUT) return null;
    const x = (c % j.lebar) + DX[a]!;
    const y = Math.floor(c / j.lebar) + DY[a]!;
    if (x < 0 || x >= j.lebar || y < 0 || y * j.lebar >= j.bilPetak) return null;
    const q = y * j.lebar + x;
    if (!j.tanah[q] || kerbau.includes(q) || j.jejak[asas + q] !== 0) return null;
    baru ??= [...kerbau];
    baru[i] = q;
  }
  if (baru) baru.sort((p, q) => p - q);
  return { h: h2, kerbau: baru ?? (kerbau as number[]) };
}

function kunci(j: Jadual, h: number, kerbau: readonly number[]): number {
  let k = 0;
  for (let i = kerbau.length - 1; i >= 0; i--) k = k * j.bilPetak + kerbau[i]!;
  return h + j.bilRumah * k;
}

const kePetak = (j: Jadual, kerbau: readonly Koordinat[]): number[] => kerbau.map((p) => p.y * j.lebar + p.x).sort((p, q) => p - q);

/**
 * True when no sequence of actions brings the house onto `sasaran` any more; false when one does; null when more than
 * `had` positions were searched without an answer (the caller then stays silent).
 */
export function buntuPantas(grid: Grid, tapak: Tapak, sasaran: Tapak, kerbau: readonly Koordinat[], had: number): boolean | null {
  const j = jadualUntuk(grid);
  const hMula = indeksRumah(grid.lebar, grid.tinggi, tapak);
  const hSasaran = indeksRumah(grid.lebar, grid.tinggi, sasaran);
  if (hMula < 0 || hSasaran < 0) return null;
  if (hMula === hSasaran) return false;
  const mula = kePetak(j, kerbau);
  const dilawati = new Set<number>([kunci(j, hMula, mula)]);
  const giliranH: number[] = [hMula];
  const giliranK: number[][] = [mula];
  for (let i = 0; i < giliranH.length; i++) {
    const h = giliranH[i]!;
    const k = giliranK[i]!;
    for (let a = 0; a < 5; a++) {
      const n = langkah(j, h, k, a);
      if (!n) continue;
      if (n.h === hSasaran) return false;
      const kn = kunci(j, n.h, n.kerbau);
      if (dilawati.has(kn)) continue;
      if (dilawati.size >= had) return null;
      dilawati.add(kn);
      giliranH.push(n.h);
      giliranK.push(n.kerbau);
    }
  }
  return true;
}

/** Every state one action away, decoded (for the equivalence test against `jiranKeadaan`). */
export function jiranPantas(grid: Grid, tapak: Tapak, kerbau: readonly Koordinat[]): { tapak: Tapak; kerbau: Koordinat[] }[] {
  const j = jadualUntuk(grid);
  const h = indeksRumah(grid.lebar, grid.tinggi, tapak);
  if (h < 0) return [];
  const k = kePetak(j, kerbau);
  const hasil: { tapak: Tapak; kerbau: Koordinat[] }[] = [];
  for (let a = 0; a < 5; a++) {
    const n = langkah(j, h, k, a);
    if (n) hasil.push({ tapak: rumahDari(j.lebar, n.h), kerbau: n.kerbau.map((c) => ({ x: c % j.lebar, y: Math.floor(c / j.lebar) })) });
  }
  return hasil;
}
