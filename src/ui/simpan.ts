import type { Bahasa } from '../i18n';
import { KEMAJUAN_KOSONG, type Kemajuan } from './kemajuan';

/**
 * Saved game (PRD D14): progress, language and mute in one localStorage key, behind try/catch so the game works
 * without storage (private mode, blocked site data, quota). Pure: the storage is passed in, so tests use a fake.
 */
export interface Simpanan extends Kemajuan {
  versi: 1;
  bahasa?: Bahasa;
  senyap?: boolean;
  /** Reduced motion chosen in settings; absent = follow the OS preference. */
  kurangGerak?: boolean;
}

/** The part of `Storage` this module needs. */
export interface Stor {
  getItem(kunci: string): string | null;
  setItem(kunci: string, nilai: string): void;
}

export const KUNCI_SIMPAN = 'angkat-rumah';

export const SIMPANAN_KOSONG: Simpanan = Object.freeze({ versi: 1, ...KEMAJUAN_KOSONG });

function nomborBulat(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/** Keeps only well-formed fields; anything odd falls back to the empty save rather than throwing. */
export function bersihkanSimpanan(d: unknown): Simpanan {
  if (!d || typeof d !== 'object') return SIMPANAN_KOSONG;
  const s = d as Partial<Simpanan> & { selesai?: unknown; dilangkau?: unknown };
  if (s.versi !== 1) return SIMPANAN_KOSONG;
  const selesai: Record<string, number> = {};
  if (s.selesai && typeof s.selesai === 'object') {
    for (const [id, langkah] of Object.entries(s.selesai as Record<string, unknown>)) {
      if (/^\d+$/.test(id) && nomborBulat(langkah)) selesai[id] = langkah;
    }
  }
  const dilangkau = Array.isArray(s.dilangkau) ? s.dilangkau.filter((x): x is number => nomborBulat(x) && x > 0) : [];
  const hasil: Simpanan = { versi: 1, selesai, dilangkau: [...new Set(dilangkau)] };
  if (s.bahasa === 'en' || s.bahasa === 'ms') hasil.bahasa = s.bahasa;
  if (typeof s.senyap === 'boolean') hasil.senyap = s.senyap;
  if (typeof s.kurangGerak === 'boolean') hasil.kurangGerak = s.kurangGerak;
  return hasil;
}

/** Reads the save; a missing, corrupt or throwing storage gives the empty save. */
export function bacaSimpanan(stor: Stor | null | undefined, kunci = KUNCI_SIMPAN): Simpanan {
  try {
    const teks = stor?.getItem(kunci);
    if (!teks) return SIMPANAN_KOSONG;
    return bersihkanSimpanan(JSON.parse(teks));
  } catch {
    return SIMPANAN_KOSONG;
  }
}

/** Writes the save; returns false (and nothing else happens) when storage refuses. */
export function tulisSimpanan(stor: Stor | null | undefined, s: Simpanan, kunci = KUNCI_SIMPAN): boolean {
  try {
    if (!stor) return false;
    stor.setItem(kunci, JSON.stringify(bersihkanSimpanan(s)));
    return true;
  } catch {
    return false;
  }
}
