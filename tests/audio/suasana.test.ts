import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { semakConfig, type ConfigGame } from '../../src/config';
import { campurSuasana, masaAdegan, susunBurung, susunCengkerik } from '../../src/audio/suasana';

// v1.3.1: the kampung ambience is generated in code; these tests pin what the pure module decides.
const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
const S = cfg.audio.suasana;

describe('ambience calls (suasana)', () => {
  it('birds: sparrow phrases of two to five chirps and four-note dove coos, all inside the loop and in range', () => {
    const b = susunBurung(S);
    expect(b).toEqual(susunBurung(S)); // the seed fixes the take
    const kicau = b.filter((x) => x.jenis === 'kicau');
    const merbuk = b.filter((x) => x.jenis === 'merbuk');
    expect(kicau.length).toBeGreaterThan(10);
    expect(merbuk.length % 4).toBe(0);
    expect(merbuk.length).toBeGreaterThanOrEqual(4);
    for (const x of b) {
      expect(x.mula).toBeGreaterThanOrEqual(0);
      expect(x.mula + x.tempoh).toBeLessThan(S.saat);
      expect(Math.abs(x.pan)).toBeLessThanOrEqual(1);
      expect(x.kuat).toBeGreaterThan(0);
      expect(x.kuat).toBeLessThanOrEqual(1);
    }
    for (const x of kicau) {
      expect(x.hz).toBeGreaterThanOrEqual(S.burung.hz_min * 0.92);
      expect(x.hz).toBeLessThanOrEqual(S.burung.hz_maks * 1.08);
    }
    for (const x of merbuk) expect(x.hz).toBeLessThan(S.burung.merbuk_hz * 1.1);
  });

  it('crickets: trains of short pulses near the configured pitch, all inside the loop', () => {
    const c = susunCengkerik(S);
    expect(c).toEqual(susunCengkerik(S));
    expect(c.length).toBeGreaterThan(S.cengkerik.bilangan * S.cengkerik.denyut * 5);
    for (const x of c) {
      expect(x.jenis).toBe('cengkerik');
      expect(x.hz).toBeGreaterThanOrEqual(S.cengkerik.hz * 0.9);
      expect(x.hz).toBeLessThanOrEqual(S.cengkerik.hz * 1.1);
      expect(x.mula + x.tempoh).toBeLessThan(S.saat);
    }
  });

  it('birds by morning, crickets by dusk, an equal-power cross-fade between', () => {
    expect(campurSuasana(S, 0)).toEqual({ burung: 1, cengkerik: 0 });
    const senja = campurSuasana(S, 1);
    expect(senja.burung).toBeCloseTo(0, 6);
    expect(senja.cengkerik).toBe(1);
    const tengah = campurSuasana(S, (S.pagi_hingga + S.senja_dari) / 2);
    expect(tengah.burung).toBeCloseTo(Math.SQRT1_2, 6);
    expect(tengah.cengkerik).toBeCloseTo(Math.SQRT1_2, 6);
    let sebelum = campurSuasana(S, 0);
    for (let m = 0.05; m <= 1; m += 0.05) {
      const kini = campurSuasana(S, m);
      expect(kini.burung).toBeLessThanOrEqual(sebelum.burung + 1e-9);
      expect(kini.cengkerik).toBeGreaterThanOrEqual(sebelum.cengkerik - 1e-9);
      expect(kini.burung ** 2 + kini.cengkerik ** 2).toBeCloseTo(1, 6);
      sebelum = kini;
    }
  });

  it('the scene behind each screen sets the hour: title and select, feast and tradition card, otherwise the level', () => {
    const seni = { masa_hari_tajuk: 0.74, masa_hari_kenduri: 1 };
    expect(masaAdegan('tajuk', 0.1, seni)).toBe(0.74);
    expect(masaAdegan('pilih', 0.1, seni)).toBe(0.74);
    expect(masaAdegan('kenduri', 0.1, seni)).toBe(1);
    expect(masaAdegan('tradisi', 0.1, seni)).toBe(1);
    for (const skrin of ['main', 'jeda', 'menang', 'tetapan']) expect(masaAdegan(skrin, 0.1, seni)).toBe(0.1);
  });
});

describe('semakConfig ambience (v1.3.1)', () => {
  it('passes the shipped values and flags bad ones', () => {
    expect(semakConfig(cfg)).toEqual([]);
    const rosak = structuredClone(cfg);
    rosak.audio.suasana.pagi_hingga = 0.9;
    rosak.audio.suasana.cengkerik.bilangan = 1.5;
    rosak.audio.suasana.volum = 2;
    const s = semakConfig(rosak).join();
    expect(s).toMatch(/pagi_hingga/);
    expect(s).toMatch(/cengkerik/);
    expect(s).toMatch(/suasana\.volum/);
    const tiada = structuredClone(cfg) as unknown as { audio: { suasana?: unknown } };
    delete tiada.audio.suasana;
    expect(semakConfig(tiada).join()).toMatch(/audio\.suasana tiada/);
  });
});
