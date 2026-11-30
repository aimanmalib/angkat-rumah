import type { Arah, ArahPusing } from '../rules';

/**
 * Player commands, independent of the device that produced them (PRD §3.3, §4.3).
 * Pure module: no DOM, so keyboard and swipe mapping are unit-tested in Node.
 */
export type Perintah =
  | { jenis: 'gerak'; arah: Arah }
  | { jenis: 'pusing'; arah: ArahPusing }
  | { jenis: 'undo' }
  | { jenis: 'mulaSemula' }
  | { jenis: 'jeda' }
  | { jenis: 'senyap' }
  | { jenis: 'skrinPenuh' }
  | { jenis: 'sahkan' }
  /** Skip the current level once D7 allows it. */
  | { jenis: 'langkau' }
  /** Open the level select. */
  | { jenis: 'pilihLevel' }
  /** Start the level at this index from the level select (only when it is unlocked). */
  | { jenis: 'mainLevel'; indeks: number }
  /** Open the settings card (from the pause menu). */
  | { jenis: 'tetapan' }
  /** Reduced motion on or off (the DOM layer computes the new value from the OS preference and the save). */
  | { jenis: 'kurangGerak'; nilai: boolean }
  /** Switch the UI language; a DOM-side setting, the flow ignores it. */
  | { jenis: 'bahasa'; bahasa: 'en' | 'ms' };

/** Keys by `KeyboardEvent.key` (lower-cased for letters). Shift is deliberately absent (D4: Windows Sticky Keys). */
const PETA_KEKUNCI: Readonly<Record<string, Perintah>> = {
  arrowup: { jenis: 'gerak', arah: 'atas' },
  arrowdown: { jenis: 'gerak', arah: 'bawah' },
  arrowleft: { jenis: 'gerak', arah: 'kiri' },
  arrowright: { jenis: 'gerak', arah: 'kanan' },
  w: { jenis: 'gerak', arah: 'atas' },
  s: { jenis: 'gerak', arah: 'bawah' },
  a: { jenis: 'gerak', arah: 'kiri' },
  d: { jenis: 'gerak', arah: 'kanan' },
  q: { jenis: 'pusing', arah: 'lawan' },
  e: { jenis: 'pusing', arah: 'jam' },
  z: { jenis: 'undo' },
  r: { jenis: 'mulaSemula' },
  escape: { jenis: 'jeda' },
  m: { jenis: 'senyap' },
  f: { jenis: 'skrinPenuh' },
  enter: { jenis: 'sahkan' },
  ' ': { jenis: 'sahkan' },
};

export interface KekunciMasuk {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
}

/**
 * Maps a key press to a command, or `null` when the game ignores it.
 * Browser shortcuts (Ctrl/Cmd/Alt combinations) are left alone. Shift is never bound, but letters typed with
 * Shift held (or Caps Lock) still work because only the letter matters.
 */
export function perintahKekunci(e: KekunciMasuk): Perintah | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  return PETA_KEKUNCI[e.key.toLowerCase()] ?? null;
}

/**
 * A swipe of at least `minPx` (CSS px) along its dominant axis is a move (PRD §4.3: 24 px from config).
 * Screen y grows downwards, matching the grid.
 */
export function arahSwipe(dx: number, dy: number, minPx: number): Arah | null {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (Math.max(ax, ay) < minPx) return null;
  if (ax === ay) return null;
  if (ax > ay) return dx > 0 ? 'kanan' : 'kiri';
  return dy > 0 ? 'bawah' : 'atas';
}

const TANPA_ARAH = new Set(['undo', 'mulaSemula', 'jeda', 'senyap', 'skrinPenuh', 'sahkan', 'langkau', 'pilihLevel', 'tetapan']);

/** Parses a button's `data-perintah` value such as `gerak:atas`, `pusing:jam`, `undo`, `mainLevel:3` or `bahasa:ms`. */
export function perintahDariData(nilai: string): Perintah | null {
  const [jenis, arah] = nilai.split(':');
  if (jenis === 'gerak' && (arah === 'atas' || arah === 'bawah' || arah === 'kiri' || arah === 'kanan')) return { jenis, arah };
  if (jenis === 'pusing' && (arah === 'jam' || arah === 'lawan')) return { jenis, arah };
  if (jenis === 'mainLevel' && arah !== undefined && /^\d+$/.test(arah)) return { jenis, indeks: Number(arah) };
  if (jenis === 'bahasa' && (arah === 'en' || arah === 'ms')) return { jenis, bahasa: arah };
  if (!arah && jenis && TANPA_ARAH.has(jenis)) return { jenis } as Perintah;
  return null;
}

/**
 * Hint key for a level (J4): the touch wording when the player is on touch and the level has one, otherwise the keyboard
 * wording; null when the level has no hint. `ada` says whether a key exists in the dictionary.
 */
export function kunciPetunjuk(levelId: number, sentuh: boolean, ada: (kunci: string) => boolean): string | null {
  const asas = `petunjuk.l${levelId}`;
  if (sentuh && ada(`${asas}.sentuh`)) return `${asas}.sentuh`;
  return ada(asas) ? asas : null;
}

/** The hint line during play: the dead-end warning after a push that blocked the plot (v1.2.0), else the level's hint. */
export function kunciPetunjukMain(levelId: number, buntu: boolean, sentuh: boolean, ada: (kunci: string) => boolean): string | null {
  if (buntu) return sentuh && ada('petunjuk.buntu.sentuh') ? 'petunjuk.buntu.sentuh' : 'petunjuk.buntu';
  return kunciPetunjuk(levelId, sentuh, ada);
}
