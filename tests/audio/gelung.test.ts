import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hzDarjah, penjanaRawak, susunGelung } from '../../src/audio/gelung';
import { tempohGelung, type ConfigGame, type ConfigMuzik } from '../../src/config';

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;

// Frozen music config: the loop's shape is tested here, the owner's tune in game.json only has to respect the PRD limit.
const MUZIK: ConfigMuzik = { tempo_bpm: 120, bar: 4, rentak_setiap_bar: 4, gelung_maks_saat: 20, benih: 3, skala: [0, 2, 4, 7, 9], asas_hz: 220 };

describe('music loop (PRD §4.5: pentatonic, at most 20 s; composed in v1.2.0)', () => {
  it('the shipped config loops within the PRD limit', () => {
    expect(tempohGelung(cfg.audio.muzik)).toBeLessThanOrEqual(cfg.audio.muzik.gelung_maks_saat);
    expect(cfg.audio.muzik.gelung_maks_saat).toBe(20);
  });

  it('every note starts inside the loop and ends not long after it', () => {
    const tempoh = tempohGelung(MUZIK);
    expect(tempoh).toBe(8);
    const not = susunGelung(MUZIK);
    expect(not.length).toBeGreaterThan(MUZIK.bar * 2);
    for (const n of not) {
      expect(n.mula).toBeGreaterThanOrEqual(0);
      expect(n.mula).toBeLessThan(tempoh);
      expect(n.tempoh).toBeGreaterThan(0);
      expect(n.kuat).toBeGreaterThan(0);
      expect(n.kuat).toBeLessThanOrEqual(1);
    }
  });

  it('only sounds pitches of the scale', () => {
    const semitone = (hz: number): number => ((Math.round(12 * Math.log2(hz / MUZIK.asas_hz)) % 12) + 12) % 12;
    for (const n of susunGelung(MUZIK)) expect(MUZIK.skala).toContain(semitone(n.hz));
  });

  it('has one bass note per bar and ends the melody on the root', () => {
    const not = susunGelung(MUZIK);
    expect(not.filter((n) => n.suara === 'bes')).toHaveLength(MUZIK.bar);
    const petik = not.filter((n) => n.suara === 'petik');
    expect(petik.at(-1)!.hz).toBeCloseTo(MUZIK.asas_hz * 2, 6);
  });

  it('is reproducible for a seed and different for another', () => {
    expect(susunGelung(MUZIK)).toEqual(susunGelung(MUZIK));
    expect(susunGelung({ ...MUZIK, benih: 4 })).not.toEqual(susunGelung(MUZIK));
    const r = penjanaRawak(1);
    const x = r();
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThan(1);
    expect(penjanaRawak(1)()).toBe(x);
  });

  it('is a composed tune (v1.2.0): the first half ends on the fifth, the second on the root', () => {
    const lapan = { ...MUZIK, bar: 8 };
    const petik = susunGelung(lapan).filter((n) => n.suara === 'petik');
    const tempohBar = (lapan.rentak_setiap_bar * 60) / lapan.tempo_bpm;
    const akhirSeparuh = petik.filter((n) => n.mula < 4 * tempohBar).at(-1)!;
    expect(akhirSeparuh.hz).toBeCloseTo(hzDarjah(lapan, 8), 6);
    expect(petik.at(-1)!.hz).toBeCloseTo(hzDarjah(lapan, 5), 6);
  });

  it('plays the rebana in every bar and a gong at the top of each four-bar half', () => {
    const lapan = { ...MUZIK, bar: 8 };
    const not = susunGelung(lapan);
    const tempohBar = (lapan.rentak_setiap_bar * 60) / lapan.tempo_bpm;
    for (let bar = 0; bar < lapan.bar; bar++) {
      const dalam = not.filter((n) => n.mula >= bar * tempohBar - 1e-9 && n.mula < (bar + 1) * tempohBar - 1e-9);
      expect(dalam.some((n) => n.suara === 'dum')).toBe(true);
      expect(dalam.some((n) => n.suara === 'tak')).toBe(true);
    }
    expect(not.filter((n) => n.suara === 'gong').map((n) => n.mula)).toEqual([0, 4 * tempohBar]);
  });

  it('still writes the tune in another scale size, only in that scale', () => {
    const empat: ConfigMuzik = { ...MUZIK, skala: [0, 3, 5, 7] };
    const semitone = (hz: number): number => ((Math.round(12 * Math.log2(hz / empat.asas_hz)) % 12) + 12) % 12;
    const not = susunGelung(empat);
    expect(not.filter((n) => n.suara === 'petik').length).toBeGreaterThan(empat.bar * 3);
    for (const n of not) expect(empat.skala).toContain(semitone(n.hz));
  });

  it('maps scale degrees across octaves', () => {
    expect(hzDarjah(MUZIK, 0)).toBe(220);
    expect(hzDarjah(MUZIK, 5)).toBeCloseTo(440, 6);
    expect(hzDarjah(MUZIK, -5)).toBeCloseTo(110, 6);
    expect(hzDarjah(MUZIK, 3)).toBeCloseTo(220 * 2 ** (7 / 12), 6);
  });
});
