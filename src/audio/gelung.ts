import { tempohGelung, type ConfigMuzik } from '../config';

/**
 * The music loop (PRD §4.5): a pentatonic phrase generated from config, at most 20 s, played quietly under the game.
 * Pure: this module only decides WHICH notes sound WHEN; `enjin.ts` renders them with Web Audio. The seed in
 * config makes the tune reproducible, so the owner can pick another tune by changing one number.
 */
export type Suara = 'petik' | 'bes';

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

/** Eighth-note rhythms for one bar of `rentak_setiap_bar` beats (1 = note, 0 = rest); the last pattern breathes. */
const CORAK = [
  [1, 0, 1, 1, 0, 1, 1, 0],
  [1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 1, 0, 1, 0, 0],
];

export function susunGelung(m: ConfigMuzik): Not[] {
  const rawak = penjanaRawak(m.benih);
  const rentak = 60 / m.tempo_bpm;
  const n = m.skala.length;
  const not: Not[] = [];
  // The melody walks the scale one octave above the base, mostly by step, and lands back on the root in the last bar.
  let darjah = n;
  for (let bar = 0; bar < m.bar; bar++) {
    const mulaBar = bar * m.rentak_setiap_bar * rentak;
    // Bass: root for most bars, the fifth-ish degree (index 3) every fourth bar, one octave below the base.
    const bes = bar % 4 === 3 ? 3 - n : -n;
    not.push({ mula: mulaBar, tempoh: m.rentak_setiap_bar * rentak, hz: hzDarjah(m, bes), kuat: 0.5, suara: 'bes' });
    const corak = CORAK[Math.floor(rawak() * CORAK.length)]!;
    const slot = m.rentak_setiap_bar * 2;
    for (let i = 0; i < slot; i++) {
      if (!corak[i % corak.length]) continue;
      const akhir = bar === m.bar - 1 && i >= slot - 2;
      if (akhir) darjah = n;
      else {
        const r = rawak();
        const langkah = r < 0.45 ? 1 : r < 0.8 ? -1 : r < 0.9 ? 2 : -2;
        darjah = Math.min(2 * n + 1, Math.max(n - 2, darjah + langkah));
      }
      const tempoh = corak[(i + 1) % corak.length] ? rentak / 2 : rentak;
      not.push({ mula: mulaBar + (i * rentak) / 2, tempoh, hz: hzDarjah(m, darjah), kuat: i % 2 === 0 ? 0.75 : 0.55, suara: 'petik' });
    }
  }
  return not.filter((x) => x.mula < tempohGelung(m));
}
