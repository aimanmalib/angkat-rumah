import { describe, expect, it } from 'vitest';
import en from '../src/i18n/en.json';
import ms from '../src/i18n/ms.json';
import { pilihBahasa, t } from '../src/i18n';

describe('i18n parity', () => {
  it('EN and BM have exactly the same keys', () => {
    expect(Object.keys(ms).sort()).toEqual(Object.keys(en).sort());
  });

  it('no empty strings in either language', () => {
    for (const kamus of [en, ms] as Record<string, string>[]) {
      for (const [k, v] of Object.entries(kamus)) expect(v.trim(), k).not.toBe('');
    }
  });
});

describe('pilihBahasa (D13)', () => {
  it('defaults to EN', () => {
    expect(pilihBahasa([])).toBe('en');
    expect(pilihBahasa(undefined)).toBe('en');
    expect(pilihBahasa(['fr-FR'])).toBe('en');
  });

  it('picks BM for Malay browsers', () => {
    expect(pilihBahasa(['ms-MY', 'en'])).toBe('ms');
    expect(pilihBahasa(['MS'])).toBe('ms');
  });

  it('respects the first known language in order', () => {
    expect(pilihBahasa(['en-GB', 'ms-MY'])).toBe('en');
  });
});

describe('t()', () => {
  it('returns the key when a string is missing', () => {
    expect(t('ms', 'tiada.kunci.ini')).toBe('tiada.kunci.ini');
  });
});

describe('tf()', () => {
  it('fills placeholders and keeps unknown ones visible', async () => {
    const { tf } = await import('../src/i18n');
    expect(tf('en', 'hud.langkah', { langkah: 3, par: 5 })).toBe('Shifts 3 · par 5');
    expect(tf('en', 'hud.langkah', { langkah: 3 })).toBe('Shifts 3 · par {par}');
  });
});
