import { buatGrid } from './grid';
import { tapakSah } from './sah';
import type { Aksi, Arah, ArahPusing, Grid, Level, Tapak } from './jenis';
import { gerakTapak, pusingTapak, samaTapak } from './tapak';

/** Immutable game state for one level. Every action returns a new state; the old one stays valid for undo. */
export interface Keadaan {
  level: Level;
  grid: Grid;
  tapak: Tapak;
  /** Moves and rotations count 1 each (PRD §4.2). */
  langkah: number;
  /** Undo stack of previous footprints, oldest first. */
  sejarah: readonly Tapak[];
  mulaSemula: number;
}

export function mulaKeadaan(level: Level): Keadaan {
  return { level, grid: buatGrid(level.baris), tapak: { ...level.mula }, langkah: 0, sejarah: [], mulaSemula: 0 };
}

/** Footprint an action would land on, before validity. */
export function tapakSelepas(tapak: Tapak, aksi: Aksi): Tapak {
  return aksi.jenis === 'gerak' ? gerakTapak(tapak, aksi.arah) : pusingTapak(tapak);
}

/** Applies an action; `null` when the destination footprint is invalid (the house does not move). */
export function cubaAksi(k: Keadaan, aksi: Aksi): Keadaan | null {
  const seterusnya = tapakSelepas(k.tapak, aksi);
  if (!tapakSah(k.grid, seterusnya)) return null;
  return { ...k, tapak: seterusnya, langkah: k.langkah + 1, sejarah: [...k.sejarah, k.tapak] };
}

export function cubaGerak(k: Keadaan, arah: Arah): Keadaan | null {
  return cubaAksi(k, { jenis: 'gerak', arah });
}

export function cubaPusing(k: Keadaan, arah: ArahPusing): Keadaan | null {
  return cubaAksi(k, { jenis: 'pusing', arah });
}

/** Unlimited undo (PRD §4.2). Undo is not a step; the step counter goes back too. No-op at the start. */
export function undo(k: Keadaan): Keadaan {
  const sebelum = k.sejarah[k.sejarah.length - 1];
  if (!sebelum) return k;
  return { ...k, tapak: sebelum, langkah: k.langkah - 1, sejarah: k.sejarah.slice(0, -1) };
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
