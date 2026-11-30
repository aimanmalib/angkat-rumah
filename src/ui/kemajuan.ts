import type { Level } from '../rules';

/**
 * Player progress (PRD D7, D14): which levels are finished (with the fewest steps) and which were skipped.
 * Pure: no DOM. Levels unlock one after another; a skipped level unlocks the next one just like a finished one. With
 * `semua` (config `semua_level_dibuka`, v1.2.0) every level is open from the start, and the current level is still the
 * first unfinished one in order.
 */
export interface Kemajuan {
  /** Level id → fewest steps taken to finish it. */
  selesai: Readonly<Record<string, number>>;
  /** Level ids the player skipped (D7) and has not finished since. */
  dilangkau: readonly number[];
}

export const KEMAJUAN_KOSONG: Kemajuan = Object.freeze({ selesai: Object.freeze({}), dilangkau: Object.freeze([]) });

export function sudahSelesai(k: Kemajuan, id: number): boolean {
  return Object.hasOwn(k.selesai, String(id));
}

export function sudahDilangkau(k: Kemajuan, id: number): boolean {
  return !sudahSelesai(k, id) && k.dilangkau.includes(id);
}

/** A level is open when all levels are (`semua`), when it is the first, or when the one before it is finished or skipped. */
export function dibuka(k: Kemajuan, levels: readonly Level[], indeks: number, semua = false): boolean {
  if (indeks < 0 || indeks >= levels.length) return false;
  if (semua || indeks === 0) return true;
  const sebelum = levels[indeks - 1]!.id;
  return sudahSelesai(k, sebelum) || k.dilangkau.includes(sebelum);
}

/** Index of the first open level that is not finished; the last level when everything is done. */
export function indeksSemasa(k: Kemajuan, levels: readonly Level[]): number {
  for (let i = 0; i < levels.length; i++) if (dibuka(k, levels, i) && !sudahSelesai(k, levels[i]!.id)) return i;
  return Math.max(0, levels.length - 1);
}

/** Records a finish, keeping the best step count. A finished level is no longer counted as skipped. */
export function catatSelesai(k: Kemajuan, id: number, langkah: number): Kemajuan {
  const lama = k.selesai[String(id)];
  const terbaik = lama === undefined ? langkah : Math.min(lama, langkah);
  return { selesai: { ...k.selesai, [String(id)]: terbaik }, dilangkau: k.dilangkau.filter((x) => x !== id) };
}

export function catatLangkau(k: Kemajuan, id: number): Kemajuan {
  if (sudahSelesai(k, id) || k.dilangkau.includes(id)) return k;
  return { selesai: k.selesai, dilangkau: [...k.dilangkau, id] };
}

export function semuaSelesai(k: Kemajuan, levels: readonly Level[]): boolean {
  return levels.length > 0 && levels.every((l) => sudahSelesai(k, l.id));
}
