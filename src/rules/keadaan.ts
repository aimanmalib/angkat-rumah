import { buatGrid, kerbauMula, petakDi } from './grid';
import { semakTapak } from './sah';
import {
  PERATURAN_PENUH,
  PETAK_TANAH,
  type Aksi,
  type Arah,
  type ArahPusing,
  type Grid,
  type Koordinat,
  type Level,
  type Peraturan,
  type Tapak,
} from './jenis';
import { DELTA_ARAH, gerakTapak, petakTapak, pusingTapak, samaTapak } from './tapak';

/** Immutable game state for one level. Every action returns a new state; the old one stays valid for undo. */
export interface Keadaan {
  level: Level;
  grid: Grid;
  tapak: Tapak;
  /** Where the sleeping buffaloes lie now (v1.1.0), top to bottom then left to right; empty on levels without them. */
  kerbau: readonly Koordinat[];
  /** Moves and rotations count 1 each (PRD §4.2). */
  langkah: number;
  /** Undo stack of previous footprints, oldest first. */
  sejarah: readonly Tapak[];
  /** Buffalo positions before each action, parallel to `sejarah`, so undo puts a pushed buffalo back. */
  sejarahKerbau: readonly (readonly Koordinat[])[];
  mulaSemula: number;
}

export function mulaKeadaan(level: Level): Keadaan {
  return {
    level,
    grid: buatGrid(level.baris),
    tapak: { ...level.mula },
    kerbau: kerbauMula(level.baris),
    langkah: 0,
    sejarah: [],
    sejarahKerbau: [],
    mulaSemula: 0,
  };
}

/** Footprint an action would land on, before validity. */
export function tapakSelepas(tapak: Tapak, aksi: Aksi): Tapak {
  return aksi.jenis === 'gerak' ? gerakTapak(tapak, aksi.arah) : pusingTapak(tapak);
}

/** Result of checking one action: where the house would stand, whether it may, the tiles to mark red, buffaloes after. */
export interface SemakanAksi {
  tapak: Tapak;
  sah: boolean;
  petakSalah: Koordinat[];
  kerbau: readonly Koordinat[];
}

const kunciPetak = (p: Koordinat): string => `${p.x},${p.y}`;

/** Buffalo positions in a stable order (top to bottom, then left to right), so equal states compare and key equally. */
export function susunKerbau(kerbau: readonly Koordinat[]): Koordinat[] {
  return [...kerbau].sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * Checks an action against the tiles (PRD §4.2) and the sleeping buffaloes (v1.1.0). A carrier stepping onto a buffalo
 * pushes it one tile on in the same direction, when that tile is open ground that holds no other buffalo and is not
 * under the house. A floor tile reaching a buffalo, a push that is blocked, or a turn that lands on a buffalo is refused,
 * and the buffalo's tile is marked. `tolak` false makes buffaloes unmovable (the solver uses it to prove a level needs
 * pushing).
 */
export function semakAksi(
  grid: Grid,
  tapak: Tapak,
  kerbau: readonly Koordinat[],
  aksi: Aksi,
  peraturan: Peraturan = PERATURAN_PENUH,
  tolak = true,
): SemakanAksi {
  const seterusnya = tapakSelepas(tapak, aksi);
  const statik = semakTapak(grid, seterusnya, peraturan);
  if (!statik.sah) return { tapak: seterusnya, sah: false, petakSalah: statik.petakSalah, kerbau };
  if (kerbau.length === 0) return { tapak: seterusnya, sah: true, petakSalah: [], kerbau };
  const ada = new Set(kerbau.map(kunciPetak));
  const petak = petakTapak(seterusnya);
  const bawahRumah = new Set(petak.map(kunciPetak));
  const salah: Koordinat[] = [];
  const pindah = new Map<string, Koordinat>();
  for (const p of petak) {
    if (!ada.has(kunciPetak(p))) continue;
    if (aksi.jenis === 'pusing' || !p.kaki || !tolak) {
      salah.push({ x: p.x, y: p.y });
      continue;
    }
    const d = DELTA_ARAH[aksi.arah];
    const q = { x: p.x + d.x, y: p.y + d.y };
    const tanah = PETAK_TANAH.has(petakDi(grid, q) ?? '#');
    if (!tanah || ada.has(kunciPetak(q)) || bawahRumah.has(kunciPetak(q))) salah.push({ x: p.x, y: p.y });
    else pindah.set(kunciPetak(p), q);
  }
  if (salah.length) return { tapak: seterusnya, sah: false, petakSalah: salah, kerbau };
  if (pindah.size === 0) return { tapak: seterusnya, sah: true, petakSalah: [], kerbau };
  return { tapak: seterusnya, sah: true, petakSalah: [], kerbau: susunKerbau(kerbau.map((b) => pindah.get(kunciPetak(b)) ?? b)) };
}

/** Applies an action; `null` when it is refused (the house does not move). */
export function cubaAksi(k: Keadaan, aksi: Aksi): Keadaan | null {
  const r = semakAksi(k.grid, k.tapak, k.kerbau, aksi);
  if (!r.sah) return null;
  return {
    ...k,
    tapak: r.tapak,
    kerbau: r.kerbau,
    langkah: k.langkah + 1,
    sejarah: [...k.sejarah, k.tapak],
    sejarahKerbau: [...k.sejarahKerbau, k.kerbau],
  };
}

export function cubaGerak(k: Keadaan, arah: Arah): Keadaan | null {
  return cubaAksi(k, { jenis: 'gerak', arah });
}

export function cubaPusing(k: Keadaan, arah: ArahPusing): Keadaan | null {
  return cubaAksi(k, { jenis: 'pusing', arah });
}

/** Unlimited undo (PRD §4.2). Undo is not a step; the step counter goes back too, and a pushed buffalo returns. */
export function undo(k: Keadaan): Keadaan {
  const sebelum = k.sejarah[k.sejarah.length - 1];
  if (!sebelum) return k;
  return {
    ...k,
    tapak: sebelum,
    kerbau: k.sejarahKerbau[k.sejarahKerbau.length - 1] ?? k.kerbau,
    langkah: k.langkah - 1,
    sejarah: k.sejarah.slice(0, -1),
    sejarahKerbau: k.sejarahKerbau.slice(0, -1),
  };
}

/** Back to the start; counts restarts for the Skip button threshold (PRD D7). */
export function mulaSemula(k: Keadaan): Keadaan {
  return { ...mulaKeadaan(k.level), mulaSemula: k.mulaSemula + 1 };
}

export function sudahMenang(k: Keadaan): boolean {
  return samaTapak(k.tapak, k.level.sasaran);
}

export function bolehUndo(k: Keadaan): boolean {
  return k.sejarah.length > 0;
}
