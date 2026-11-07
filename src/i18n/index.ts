import en from './en.json';
import ms from './ms.json';

export type Bahasa = 'en' | 'ms';
export type Kamus = Record<string, string>;

export const KAMUS: Record<Bahasa, Kamus> = { en, ms };
export const BAHASA_LALAI: Bahasa = 'en';

/** D13: EN by default; BM when the browser prefers Malay. */
export function pilihBahasa(senarai: readonly string[] | undefined): Bahasa {
  for (const tag of senarai ?? []) {
    const utama = tag.toLowerCase().split('-')[0];
    if (utama === 'ms') return 'ms';
    if (utama === 'en') return 'en';
  }
  return BAHASA_LALAI;
}

/** Look up a key; falls back to EN, then to the key itself so a missing string is visible, not blank. */
export function t(bahasa: Bahasa, kunci: string): string {
  return KAMUS[bahasa][kunci] ?? KAMUS[BAHASA_LALAI][kunci] ?? kunci;
}

/** `t` with `{name}` placeholders filled from `nilai`. Unknown placeholders stay visible. */
export function tf(bahasa: Bahasa, kunci: string, nilai: Record<string, string | number>): string {
  return t(bahasa, kunci).replace(/\{(\w+)\}/g, (asal, nama: string) => (nama in nilai ? String(nilai[nama]) : asal));
}
