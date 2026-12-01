import type { ConfigSuasana } from '../config';
import { penjanaRawak } from './gelung';

/**
 * Kampung ambience (v1.3.1), generated in code like the music loop. Pure: this module only decides which calls sound when
 * and how loud each layer is; `enjin.ts` renders them once with an OfflineAudioContext and loops the result.
 *
 * Morning: sparrow chirps and the soft rolling coo of a zebra dove (burung merbuk), a sound of every Malay kampung.
 * Dusk: a field of crickets. The two loops cross-fade with the scene's time of day (`masa_hari`).
 */
export type JenisBunyi = 'kicau' | 'merbuk' | 'cengkerik';

export interface BunyiSuasana {
  /** Start, seconds from the loop start. */
  mula: number;
  jenis: JenisBunyi;
  hz: number;
  /** Length of this one call, seconds. */
  tempoh: number;
  /** 0..1 */
  kuat: number;
  /** Stereo position -1 (left) .. 1 (right). */
  pan: number;
  /** Crickets only: which cricket this pulse belongs to (each cricket is rendered as one oscillator). */
  kumpulan?: number;
}

/** A bird loop: sparrow phrases of a few quick chirps, and now and then a dove's four-note coo. */
export function susunBurung(s: ConfigSuasana): BunyiSuasana[] {
  const rawak = penjanaRawak(s.benih);
  const b = s.burung;
  const hasil: BunyiSuasana[] = [];
  // Sparrows: a phrase of 2 to 5 chirps, each a quick sweep, phrases spaced by a random gap. Phrases alternate between the
  // left and the right (review v1.3.1: random places left the loop 2.5 to 5 dB louder on one side).
  let sisi = 1;
  for (let t = 0.4 + rawak() * b.jeda_min; t < s.saat - 0.6; t += b.jeda_min + rawak() * (b.jeda_maks - b.jeda_min)) {
    const bil = 2 + Math.floor(rawak() * 4);
    sisi = -sisi;
    const pan = sisi * (0.2 + rawak() * 0.6);
    const asas = b.hz_min + rawak() * (b.hz_maks - b.hz_min);
    for (let i = 0; i < bil; i++) {
      const mula = t + i * (0.07 + rawak() * 0.05);
      if (mula >= s.saat - 0.2) break;
      hasil.push({ mula, jenis: 'kicau', hz: asas * (0.92 + rawak() * 0.16), tempoh: 0.045 + rawak() * 0.03, kuat: 0.5 + rawak() * 0.5, pan });
    }
  }
  // Doves: "kur, kur-kur, kuuur" low and soft, at most once per `merbuk_jeda` seconds.
  let sisiMerbuk = rawak() < 0.5 ? 1 : -1;
  for (let t = 1.5 + rawak() * 2; t < s.saat - 2.2; t += b.merbuk_jeda + rawak() * b.merbuk_jeda) {
    sisiMerbuk = -sisiMerbuk;
    const pan = sisiMerbuk * (0.15 + rawak() * 0.35);
    const nada = [1, 1.06, 1.03, 0.94];
    const jarak = [0, 0.38, 0.6, 0.95];
    const panjang = [0.22, 0.16, 0.2, 0.55];
    nada.forEach((n, i) =>
      hasil.push({ mula: t + jarak[i]!, jenis: 'merbuk', hz: b.merbuk_hz * n, tempoh: panjang[i]!, kuat: i === 3 ? 0.9 : 0.7, pan }),
    );
  }
  return hasil.sort((a, c) => a.mula - c.mula);
}

/** A cricket loop: a few crickets, each chirping in short trains of pulses at its own pitch, rhythm and place. */
export function susunCengkerik(s: ConfigSuasana): BunyiSuasana[] {
  const rawak = penjanaRawak(s.benih + 1);
  const c = s.cengkerik;
  const hasil: BunyiSuasana[] = [];
  for (let k = 0; k < c.bilangan; k++) {
    const hz = c.hz * (0.9 + rawak() * 0.2);
    const rentak = c.rentak_saat * (0.85 + rawak() * 0.3);
    // Spread evenly from left to right (with a little jitter), so the field does not lean to one side.
    const tempat = c.bilangan > 1 ? -0.6 + (1.2 * k) / (c.bilangan - 1) : 0;
    const pan = Math.max(-1, Math.min(1, tempat + (rawak() - 0.5) * 0.2));
    const kuat = 0.7 + rawak() * 0.15;
    for (let t = rawak() * rentak; t < s.saat - 0.2; t += rentak * (0.95 + rawak() * 0.1)) {
      // Each chirp is a train of `denyut` pulses; a cricket now and then pauses for a beat.
      if (rawak() < 0.12) continue;
      for (let i = 0; i < c.denyut; i++) {
        hasil.push({ mula: t + i * c.denyut_saat, jenis: 'cengkerik', hz, tempoh: c.denyut_saat * 0.55, kuat, pan, kumpulan: k });
      }
    }
  }
  return hasil.sort((a, c2) => a.mula - c2.mula);
}

/** How loud each layer is for a scene's time of day: birds until `pagi_hingga`, crickets from `senja_dari`, a cross-fade between. */
export function campurSuasana(s: ConfigSuasana, masaHari: number): { burung: number; cengkerik: number } {
  const m = Math.min(1, Math.max(0, masaHari));
  const lebar = Math.max(1e-6, s.senja_dari - s.pagi_hingga);
  const ke = Math.min(1, Math.max(0, (m - s.pagi_hingga) / lebar));
  // Equal-power cross-fade, so the middle of the day is not quieter than either end.
  return { burung: Math.cos((ke * Math.PI) / 2), cengkerik: Math.sin((ke * Math.PI) / 2) };
}

