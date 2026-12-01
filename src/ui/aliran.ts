import {
  bolehUndo,
  buntuPantas,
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
import type { BahagianLevel } from '../config';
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

/** Which scene is drawn behind a screen (v1.3.1): the title scene behind the title and the level select, the feast behind
 *  the feast and tradition cards, otherwise the board. The renderer and the ambience both read it. */
export function adeganSkrin(skrin: Skrin): 'tajuk' | 'kenduri' | 'papan' {
  if (skrin === 'tajuk' || skrin === 'pilih') return 'tajuk';
  if (skrin === 'kenduri' || skrin === 'tradisi') return 'kenduri';
  return 'papan';
}

/** The time of day of that scene: the configured title or feast hour, or the level's own. */
export function masaAdegan(skrin: Skrin, masaLevel: number, seni: { masa_hari_tajuk: number; masa_hari_kenduri: number }): number {
  const a = adeganSkrin(skrin);
  return a === 'tajuk' ? seni.masa_hari_tajuk : a === 'kenduri' ? seni.masa_hari_kenduri : masaLevel;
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
  /** A push has left no way to the plot (v1.2.0): proved by a search of at most `hadBuntu` states. Undo clears it. */
  buntu: boolean;
  /** Budget of that search (config `penyelesai.had_buntu`); 0 = no check. */
  hadBuntu: number;
  /** Parts of the game (config `bahagian`, v1.3.0): the feast follows the last level of each. Empty = one part. */
  bahagian: readonly BahagianLevel[];
}

export interface PilihanAliran {
  kemajuan?: Kemajuan;
  kini?: number;
  langkau?: HadLangkau;
  semuaDibuka?: boolean;
  hadBuntu?: number;
  bahagian?: readonly BahagianLevel[];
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
    buntu: false,
    hadBuntu: pilihan.hadBuntu ?? 0,
    bahagian: pilihan.bahagian ?? [],
  };
}

/**
 * True when no sequence of moves can bring the house to its plot any more (v1.2.0). Only pushes can cause this: every
 * other move can be walked back, so the answer only changes when the buffaloes move. Since v1.2.1 the fast search in
 * `src/rules/buntu.ts` answers it; "unknown" (more than `had` positions) counts as false, so the warning never shows
 * without proof, and `had` covers every position of the shipped levels (tests/rules/buntu.test.ts).
 */
export function semakBuntu(k: Keadaan, had: number): boolean {
  if (had <= 0 || k.kerbau.length === 0) return false;
  return buntuPantas(k.grid, k.tapak, k.level.sasaran, k.kerbau, had) === true;
}

function keLevel(a: Aliran, indeks: number, kini: number): Aliran {
  return {
    ...mulaAliran(a.levels, indeks, 'main', {
      kemajuan: a.kemajuan,
      kini,
      langkau: a.langkau,
      semuaDibuka: a.semuaDibuka,
      hadBuntu: a.hadBuntu,
      bahagian: a.bahagian,
    }),
    senyap: a.senyap,
    kurangGerak: a.kurangGerak,
  };
}

/** True when the level at `indeks` is the last of its part (v1.3.0): the next level starts a part, or there is none. */
export function akhirBahagian(a: Pick<Aliran, 'levels' | 'bahagian'>, indeks: number): boolean {
  const berikut = a.levels[indeks + 1];
  return !berikut || a.bahagian.some((b) => b.dari === berikut.id);
}

/** The level after this one, or the feast once the last level of a part is left behind (the house is on its plot). */
function seterusnya(a: Aliran, kini: number): Aliran {
  return akhirBahagian(a, a.indeks) ? { ...a, skrin: 'kenduri', tolakan: null } : keLevel(a, a.indeks + 1, kini);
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
  if (!sudahMenang(baru)) {
    const buntu = baru.kerbau === a.keadaan.kerbau ? a.buntu : semakBuntu(baru, a.hadBuntu);
    return { ...a, keadaan: baru, tolakan: null, skrin: 'main', buntu };
  }
  return { ...a, keadaan: baru, tolakan: null, skrin: 'menang', buntu: false, kemajuan: catatSelesai(a.kemajuan, baru.level.id, baru.langkah) };
}

function semasaMain(a: Aliran, p: Perintah, kini: number): Aliran {
  switch (p.jenis) {
    case 'gerak':
      return cuba(a, { jenis: 'gerak', arah: p.arah });
    case 'pusing':
      return cuba(a, { jenis: 'pusing', arah: p.arah });
    case 'undo': {
      if (!bolehUndo(a.keadaan)) return a;
      const baru = undo(a.keadaan);
      return { ...a, keadaan: baru, tolakan: null, buntu: baru.kerbau === a.keadaan.kerbau ? a.buntu : semakBuntu(baru, a.hadBuntu) };
    }
    case 'mulaSemula':
      return { ...a, keadaan: mulaSemula(a.keadaan), tolakan: null, buntu: false };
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
      if (p.jenis === 'mulaSemula') return { ...a, skrin: 'main', keadaan: mulaSemula(a.keadaan), tolakan: null, buntu: false };
      if (p.jenis === 'langkau') return langkau(a, kini);
      if (p.jenis === 'pilihLevel') return { ...a, skrin: 'pilih' };
      if (p.jenis === 'tetapan') return { ...a, skrin: 'tetapan' };
      return a;
    case 'tetapan':
      return p.jenis === 'jeda' || p.jenis === 'sahkan' ? { ...a, skrin: 'jeda' } : a;
    case 'menang':
      if (p.jenis === 'sahkan') return seterusnya(a, kini);
      if (p.jenis === 'mulaSemula') return { ...a, skrin: 'main', keadaan: mulaSemula(a.keadaan), tolakan: null, buntu: false };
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
