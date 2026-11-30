import { tempohGelung, type ConfigMuzik } from '../config';

/**
 * The music loop (PRD §4.5): a pentatonic tune generated from config, at most 20 s, played quietly under the game.
 * Pure: this module only decides WHICH notes sound WHEN; `enjin.ts` renders them with Web Audio.
 *
 * v1.2.0 (D-54): a composed eight-bar tune replaces the v1.0 random walk. Bars 1–4 ask (I–vi–IV–V, ending on the fifth),
 * bars 5–8 answer (ending on the root), over a bass note per bar, a rebana pattern (low "dum", dry "tak") and a soft gong
 * at the top of each half. The seed in config picks small variations (passing notes, accents), so the owner can pick
 * another take by changing one number.
 */
export type Suara = 'petik' | 'bes' | 'gong' | 'dum' | 'tak';

export interface Not {
  /** Start, seconds from the loop start. */
  mula: number;
  tempoh: number;
  hz: number;
  /** 0..1 */
  kuat: number;
  suara: Suara;
}

/** mulberry32: tiny seeded generator, enough for a tune. */
export function penjanaRawak(benih: number): () => number {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Frequency of scale degree `darjah` (0 = base note; one octave up every `skala.length` degrees; negative goes down). */
export function hzDarjah(m: ConfigMuzik, darjah: number): number {
  const n = m.skala.length;
  const oktaf = Math.floor(darjah / n);
  const semitone = m.skala[((darjah % n) + n) % n]! + 12 * oktaf;
  return m.asas_hz * 2 ** (semitone / 12);
}

/**
 * The tune, written for a five-note scale as degrees (5 = the root an octave up) with lengths in eighth notes; each bar
 * fills eight eighths. `null` = rest. With the shipped scale (A B D E F#): 5 = A4, 7 = D5, 8 = E5, 10 = A5.
 */
type Frasa = readonly (readonly [number | null, number])[];
const LAGU: readonly Frasa[] = [
  [[5, 2], [6, 1], [7, 1], [8, 2], [7, 2]],
  [[9, 2], [8, 1], [7, 1], [6, 4]],
  [[7, 1], [6, 1], [5, 2], [6, 1], [7, 1], [8, 2]],
  [[9, 1], [8, 1], [7, 2], [8, 4]],
  [[5, 2], [6, 1], [7, 1], [8, 2], [10, 2]],
  [[9, 2], [8, 1], [9, 1], [8, 2], [7, 2]],
  [[8, 2], [7, 1], [6, 1], [7, 2], [8, 2]],
  [[6, 1], [7, 1], [6, 1], [5, 1], [5, 4]],
];
/** Optional passing notes the seed may add: bar index → a variant of that bar. */
const UBAH: Readonly<Record<number, Frasa>> = {
  1: [[9, 2], [8, 1], [7, 1], [6, 2], [7, 1], [6, 1]],
  5: [[9, 1], [10, 1], [9, 1], [8, 1], [8, 2], [7, 2]],
};
/** Bass root of each bar (five-note degrees, one octave below the base): A F# D E, A F# E A. */
const AKAR = [0, -1, -3, -2, 0, -1, -2, 0];
/** Rebana per bar, in eighths: "dum" (low, open) and "tak" (dry, high). The last bar of the loop leads back in. */
const REBANA = { dum: [0, 4, 5], tak: [2, 6] } as const;
const REBANA_AKHIR = { dum: [0, 4], tak: [5, 6, 7] } as const;

/** Five-note degree → this scale's degree, index by index, so another scale in config still yields a tune. */
function darjahSkala(m: ConfigMuzik, d: number): number {
  const n = m.skala.length;
  const oktaf = Math.floor(d / 5);
  const indeks = ((d % 5) + 5) % 5;
  return oktaf * n + Math.min(indeks, n - 1);
}

export function susunGelung(m: ConfigMuzik): Not[] {
  const rawak = penjanaRawak(m.benih);
  const lapan = 30 / m.tempo_bpm; // one eighth note, in seconds
  const tempohBar = m.rentak_setiap_bar * 2 * lapan;
  const not: Not[] = [];
  for (let bar = 0; bar < m.bar; bar++) {
    const mulaBar = bar * tempohBar;
    const akhir = bar === m.bar - 1;
    // The last bar always cadences on the root, whatever the bar count.
    const indeks = akhir ? LAGU.length - 1 : bar % LAGU.length;
    const frasa = UBAH[indeks] && rawak() < 0.5 ? UBAH[indeks]! : LAGU[indeks]!;
    let lapanKe = 0;
    for (const [d, panjang] of frasa) {
      if (d !== null) {
        const tekan = lapanKe % 4 === 0 ? 0.8 : lapanKe % 2 === 0 ? 0.66 : 0.56;
        not.push({
          mula: mulaBar + lapanKe * lapan,
          tempoh: panjang * lapan,
          hz: hzDarjah(m, darjahSkala(m, d)),
          kuat: Math.min(1, tekan + (rawak() - 0.5) * 0.12),
          suara: 'petik',
        });
      }
      lapanKe += panjang;
    }
    const akar = darjahSkala(m, akhir ? 0 : AKAR[indeks]!) - m.skala.length;
    not.push({ mula: mulaBar, tempoh: tempohBar, hz: hzDarjah(m, akar), kuat: 0.5, suara: 'bes' });
    if (bar % 4 === 0) not.push({ mula: mulaBar, tempoh: tempohBar * 1.5, hz: hzDarjah(m, -2 * m.skala.length), kuat: 0.45, suara: 'gong' });
    const rebana = akhir ? REBANA_AKHIR : REBANA;
    for (const i of rebana.dum) {
      not.push({ mula: mulaBar + i * lapan, tempoh: lapan, hz: hzDarjah(m, -3 * m.skala.length), kuat: i === 0 ? 0.7 : 0.5, suara: 'dum' });
    }
    for (const i of rebana.tak) {
      not.push({ mula: mulaBar + i * lapan, tempoh: lapan / 2, hz: hzDarjah(m, 3 * m.skala.length), kuat: 0.35 + rawak() * 0.1, suara: 'tak' });
    }
  }
  return not.filter((x) => x.mula < tempohGelung(m));
}
