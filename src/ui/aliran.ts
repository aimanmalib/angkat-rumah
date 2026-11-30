import {
  bolehUndo,
  cubaAksi,
  mulaKeadaan,
  mulaSemula,
  semakAksi,
  sudahMenang,
  undo,
  type Aksi,
  type Keadaan,
  type Koordinat,
  type Level,
  type Tapak,
} from '../rules';
import type { Perintah } from './input';
import { catatLangkau, catatSelesai, dibuka, indeksSemasa, KEMAJUAN_KOSONG, type Kemajuan } from './kemajuan';

/** Which screen the flow shows. Settings (`tetapan`) open from the pause menu and return to it. */
export type Skrin = 'tajuk' | 'pilih' | 'main' | 'jeda' | 'menang' | 'kenduri' | 'tradisi' | 'tetapan';

/** A refused action: where the house would have gone and which tiles broke a rule (drawn red, PRD §4.2). */
export interface Tolakan {
  tapak: Tapak;
  petakSalah: Koordinat[];
}

/** Skip thresholds (PRD D7) from config `langkau`: seconds on one level, or restarts of it. */
export interface HadLangkau {
  saat: number;
  mula_semula: number;
}

/** Pure level-flow state. The DOM layer feeds it commands (with its clock) and draws whatever it holds. */
export interface Aliran {
  levels: readonly Level[];
  indeks: number;
  keadaan: Keadaan;
  skrin: Skrin;
  senyap: boolean;
  /** Reduced motion chosen in settings; `null` = follow the OS preference (the DOM layer reads the media query). */
  kurangGerak: boolean | null;
  tolakan: Tolakan | null;
  kemajuan: Kemajuan;
  /** Clock reading (ms) when the current level started: the skip timer counts from here. */
  mulaMs: number;
  langkau: HadLangkau;
  /** Every level can be started from the level select (config `semua_level_dibuka`, v1.2.0). */
  semuaDibuka: boolean;
}

export interface PilihanAliran {
  kemajuan?: Kemajuan;
  kini?: number;
  langkau?: HadLangkau;
  semuaDibuka?: boolean;
}

/** Without thresholds from config the skip never appears. */
const LANGKAU_TIADA: HadLangkau = { saat: Number.POSITIVE_INFINITY, mula_semula: Number.POSITIVE_INFINITY };

export function mulaAliran(levels: readonly Level[], indeks = 0, skrin: Skrin = 'main', pilihan: PilihanAliran = {}): Aliran {
  const level = levels[indeks];
  if (!level) throw new Error(`tiada level pada indeks ${indeks}`);
  return {
    levels,
    indeks,
    keadaan: mulaKeadaan(level),
    skrin,
    senyap: false,
    kurangGerak: null,
    tolakan: null,
    kemajuan: pilihan.kemajuan ?? KEMAJUAN_KOSONG,
    mulaMs: pilihan.kini ?? 0,
    langkau: pilihan.langkau ?? LANGKAU_TIADA,
    semuaDibuka: pilihan.semuaDibuka ?? false,
  };
}

function keLevel(a: Aliran, indeks: number, kini: number): Aliran {
  return {
    ...mulaAliran(a.levels, indeks, 'main', { kemajuan: a.kemajuan, kini, langkau: a.langkau, semuaDibuka: a.semuaDibuka }),
    senyap: a.senyap,
    kurangGerak: a.kurangGerak,
  };
}

/** The level after this one, or the feast once the last level is left behind. */
function seterusnya(a: Aliran, kini: number): Aliran {
  return a.indeks + 1 < a.levels.length ? keLevel(a, a.indeks + 1, kini) : { ...a, skrin: 'kenduri', tolakan: null };
}

/** PRD D7: the skip is offered after `saat` seconds on the same level, or `mula_semula` restarts of it. */
export function bolehLangkau(a: Aliran, kini: number): boolean {
  if (a.skrin !== 'main' && a.skrin !== 'jeda') return false;
  return kini - a.mulaMs >= a.langkau.saat * 1000 || a.keadaan.mulaSemula >= a.langkau.mula_semula;
}

function langkau(a: Aliran, kini: number): Aliran {
  if (!bolehLangkau(a, kini)) return a;
  return seterusnya({ ...a, kemajuan: catatLangkau(a.kemajuan, a.keadaan.level.id) }, kini);
}

function cuba(a: Aliran, aksi: Aksi): Aliran {
  const baru = cubaAksi(a.keadaan, aksi);
  if (!baru) {
    const { tapak, petakSalah } = semakAksi(a.keadaan.grid, a.keadaan.tapak, a.keadaan.kerbau, aksi);
    return { ...a, tolakan: { tapak, petakSalah } };
  }
  if (!sudahMenang(baru)) return { ...a, keadaan: baru, tolakan: null, skrin: 'main' };
  return { ...a, keadaan: baru, tolakan: null, skrin: 'menang', kemajuan: catatSelesai(a.kemajuan, baru.level.id, baru.langkah) };
}

function semasaMain(a: Aliran, p: Perintah, kini: number): Aliran {
  switch (p.jenis) {
    case 'gerak':
      return cuba(a, { jenis: 'gerak', arah: p.arah });
    case 'pusing':
      return cuba(a, { jenis: 'pusing', arah: p.arah });
    case 'undo':
      return bolehUndo(a.keadaan) ? { ...a, keadaan: undo(a.keadaan), tolakan: null } : a;
    case 'mulaSemula':
      return { ...a, keadaan: mulaSemula(a.keadaan), tolakan: null };
    case 'jeda':
      return { ...a, skrin: 'jeda', tolakan: null };
    case 'langkau':
      return langkau(a, kini);
    case 'pilihLevel':
      return { ...a, skrin: 'pilih', tolakan: null };
    default:
      return a;
  }
}

function semasaPilih(a: Aliran, p: Perintah, kini: number): Aliran {
  if (p.jenis === 'sahkan') return keLevel(a, indeksSemasa(a.kemajuan, a.levels), kini);
  if (p.jenis === 'mainLevel') return dibuka(a.kemajuan, a.levels, p.indeks, a.semuaDibuka) ? keLevel(a, p.indeks, kini) : a;
  if (p.jenis === 'jeda') return { ...a, skrin: 'tajuk' };
  return a;
}

/**
 * Applies one command. `kini` is the caller's clock in ms (the skip timer and level start times are measured with it).
 * Mute and reduced motion toggle everywhere; fullscreen and language are DOM side effects, so they never change state here.
 */
export function jalankan(a: Aliran, p: Perintah, kini = 0): Aliran {
  if (p.jenis === 'senyap') return { ...a, senyap: !a.senyap };
  if (p.jenis === 'kurangGerak') return a.kurangGerak === p.nilai ? a : { ...a, kurangGerak: p.nilai };
  switch (a.skrin) {
    case 'tajuk':
      return p.jenis === 'sahkan' ? { ...a, skrin: 'pilih' } : a;
    case 'pilih':
      return semasaPilih(a, p, kini);
    case 'main':
      return semasaMain(a, p, kini);
    case 'jeda':
      if (p.jenis === 'jeda' || p.jenis === 'sahkan') return { ...a, skrin: 'main' };
      if (p.jenis === 'mulaSemula') return { ...a, skrin: 'main', keadaan: mulaSemula(a.keadaan), tolakan: null };
      if (p.jenis === 'langkau') return langkau(a, kini);
      if (p.jenis === 'pilihLevel') return { ...a, skrin: 'pilih' };
      if (p.jenis === 'tetapan') return { ...a, skrin: 'tetapan' };
      return a;
    case 'tetapan':
      return p.jenis === 'jeda' || p.jenis === 'sahkan' ? { ...a, skrin: 'jeda' } : a;
    case 'menang':
      if (p.jenis === 'sahkan') return seterusnya(a, kini);
      if (p.jenis === 'mulaSemula') return { ...a, skrin: 'main', keadaan: mulaSemula(a.keadaan), tolakan: null };
      if (p.jenis === 'pilihLevel') return { ...a, skrin: 'pilih' };
      return a;
    case 'kenduri':
      return p.jenis === 'sahkan' ? { ...a, skrin: 'tradisi' } : a;
    case 'tradisi':
      return p.jenis === 'sahkan' || p.jenis === 'jeda' ? { ...a, skrin: 'pilih' } : a;
  }
}

/** Clears the red refusal outline once its display time is over. */
export function padamTolakan(a: Aliran): Aliran {
  return a.tolakan ? { ...a, tolakan: null } : a;
}

/** Destination of a rotation (both directions land on the same tiles) and the tiles that would break a rule. */
export function pratontonPusing(k: Keadaan): Tolakan & { sah: boolean } {
  const { tapak, sah, petakSalah } = semakAksi(k.grid, k.tapak, k.kerbau, { jenis: 'pusing', arah: 'jam' });
  return { tapak, petakSalah, sah };
}
