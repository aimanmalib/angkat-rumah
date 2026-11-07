import { petakDi } from './grid';
import {
  PERATURAN_PENUH,
  PETAK_AIR,
  PETAK_RENDAH,
  PETAK_TANAH,
  PETAK_TINGGI,
  PETAK_TITI,
  type Grid,
  type Koordinat,
  type Peraturan,
  type Tapak,
} from './jenis';
import { petakLantai, petakTapak } from './tapak';

export interface SemakanTapak {
  sah: boolean;
  /** Tiles that break a rule (drawn red in the preview, PRD §4.2). */
  petakSalah: Koordinat[];
}

/** Can a foot stand on this tile character? */
export function kakiBoleh(aksara: string | undefined, peraturan: Peraturan = PERATURAN_PENUH): boolean {
  if (aksara === undefined) return false;
  if (PETAK_TANAH.has(aksara)) return true;
  if (aksara === PETAK_TITI) return peraturan.titi;
  return false;
}

/** Can floor-only tiles sit above this tile character? */
export function lantaiBoleh(aksara: string | undefined, peraturan: Peraturan = PERATURAN_PENUH): boolean {
  if (aksara === undefined) return false;
  if (PETAK_TINGGI.has(aksara)) return false;
  if (PETAK_TANAH.has(aksara) || aksara === PETAK_TITI) return true;
  if (PETAK_RENDAH.has(aksara) || aksara === PETAK_AIR) return peraturan.lantaiAtasRendah;
  return false;
}

/**
 * PRD §4.2: all 8 tiles inside the grid; no tall tile anywhere; feet not on `f`, `c`, `b`, `~`
 * (bridges `=` carry feet); the 2×2 floor may be above low tiles, water and bridges.
 */
export function semakTapak(grid: Grid, tapak: Tapak, peraturan: Peraturan = PERATURAN_PENUH): SemakanTapak {
  const petakSalah: Koordinat[] = [];
  for (const p of petakTapak(tapak)) {
    const aksara = petakDi(grid, p);
    const ok = p.kaki ? kakiBoleh(aksara, peraturan) : lantaiBoleh(aksara, peraturan);
    if (!ok) petakSalah.push({ x: p.x, y: p.y });
  }
  return { sah: petakSalah.length === 0, petakSalah };
}

export function tapakSah(grid: Grid, tapak: Tapak, peraturan: Peraturan = PERATURAN_PENUH): boolean {
  return semakTapak(grid, tapak, peraturan).sah;
}

/** Floor tiles currently above a given low tile character (chickens crow when the floor crosses them, PRD §4.2). */
export function lantaiDiAtas(grid: Grid, tapak: Tapak, aksara: string): Koordinat[] {
  return petakLantai(tapak)
    .filter((p) => petakDi(grid, p) === aksara)
    .map((p) => ({ x: p.x, y: p.y }));
}
