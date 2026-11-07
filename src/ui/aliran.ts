import {
  bolehUndo,
  cubaAksi,
  mulaKeadaan,
  mulaSemula,
  semakTapak,
  sudahMenang,
  tapakSelepas,
  undo,
  type Aksi,
  type Keadaan,
  type Koordinat,
  type Level,
  type Tapak,
} from '../rules';
import type { Perintah } from './input';

/** Which screen the flow shows. Level select, settings and the ending card arrive in P4b/P5. */
export type Skrin = 'tajuk' | 'main' | 'jeda' | 'menang' | 'habis';

/** A refused action: where the house would have gone and which tiles broke a rule (drawn red, PRD §4.2). */
export interface Tolakan {
  tapak: Tapak;
  petakSalah: Koordinat[];
}

/** Pure level-flow state. The DOM layer feeds it commands and draws whatever it holds. */
export interface Aliran {
  levels: readonly Level[];
  indeks: number;
  keadaan: Keadaan;
  skrin: Skrin;
  senyap: boolean;
  tolakan: Tolakan | null;
}

export function mulaAliran(levels: readonly Level[], indeks = 0, skrin: Skrin = 'main'): Aliran {
  const level = levels[indeks];
  if (!level) throw new Error(`tiada level pada indeks ${indeks}`);
  return { levels, indeks, keadaan: mulaKeadaan(level), skrin, senyap: false, tolakan: null };
}

function keLevel(a: Aliran, indeks: number): Aliran {
  return { ...mulaAliran(a.levels, indeks), senyap: a.senyap };
}

function cuba(a: Aliran, aksi: Aksi): Aliran {
  const baru = cubaAksi(a.keadaan, aksi);
  if (!baru) {
    const tapak = tapakSelepas(a.keadaan.tapak, aksi);
    return { ...a, tolakan: { tapak, petakSalah: semakTapak(a.keadaan.grid, tapak).petakSalah } };
  }
  return { ...a, keadaan: baru, tolakan: null, skrin: sudahMenang(baru) ? 'menang' : 'main' };
}

function semasaMain(a: Aliran, p: Perintah): Aliran {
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
    default:
      return a;
  }
}

/** Applies one command. Mute toggles everywhere; fullscreen is a DOM side effect, so it never changes state here. */
export function jalankan(a: Aliran, p: Perintah): Aliran {
  if (p.jenis === 'senyap') return { ...a, senyap: !a.senyap };
  switch (a.skrin) {
    case 'tajuk':
      return p.jenis === 'sahkan' ? { ...a, skrin: 'main' } : a;
    case 'main':
      return semasaMain(a, p);
    case 'jeda':
      if (p.jenis === 'jeda' || p.jenis === 'sahkan') return { ...a, skrin: 'main' };
      if (p.jenis === 'mulaSemula') return { ...a, skrin: 'main', keadaan: mulaSemula(a.keadaan), tolakan: null };
      return a;
    case 'menang':
      if (p.jenis === 'sahkan') return a.indeks + 1 < a.levels.length ? keLevel(a, a.indeks + 1) : { ...a, skrin: 'habis' };
      if (p.jenis === 'mulaSemula') return { ...a, skrin: 'main', keadaan: mulaSemula(a.keadaan), tolakan: null };
      return a;
    case 'habis':
      return p.jenis === 'sahkan' ? keLevel(a, 0) : a;
  }
}

/** Clears the red refusal outline once its display time is over. */
export function padamTolakan(a: Aliran): Aliran {
  return a.tolakan ? { ...a, tolakan: null } : a;
}

/** Destination of a rotation (both directions land on the same tiles) and the tiles that would break a rule. */
export function pratontonPusing(k: Keadaan): Tolakan & { sah: boolean } {
  const tapak = tapakSelepas(k.tapak, { jenis: 'pusing', arah: 'jam' });
  const { sah, petakSalah } = semakTapak(k.grid, tapak);
  return { tapak, petakSalah, sah };
}
