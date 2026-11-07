import { describe, expect, it } from 'vitest';
import { bacaSimpanan, bersihkanSimpanan, KUNCI_SIMPAN, SIMPANAN_KOSONG, tulisSimpanan, type Stor } from '../../src/ui/simpan';

function storPalsu(awal: Record<string, string> = {}): Stor & { data: Record<string, string> } {
  const data = { ...awal };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
}

describe('saved game (D14: localStorage behind try/catch)', () => {
  it('round-trips progress, language and mute', () => {
    const stor = storPalsu();
    expect(tulisSimpanan(stor, { versi: 1, selesai: { '1': 4, '2': 9 }, dilangkau: [3], bahasa: 'ms', senyap: true })).toBe(true);
    expect(bacaSimpanan(stor)).toEqual({ versi: 1, selesai: { '1': 4, '2': 9 }, dilangkau: [3], bahasa: 'ms', senyap: true });
    expect(Object.keys(stor.data)).toEqual([KUNCI_SIMPAN]);
  });

  it('missing, corrupt or foreign data reads as the empty save', () => {
    expect(bacaSimpanan(storPalsu())).toEqual(SIMPANAN_KOSONG);
    expect(bacaSimpanan(storPalsu({ [KUNCI_SIMPAN]: '{not json' }))).toEqual(SIMPANAN_KOSONG);
    expect(bacaSimpanan(storPalsu({ [KUNCI_SIMPAN]: '"teks"' }))).toEqual(SIMPANAN_KOSONG);
    expect(bacaSimpanan(storPalsu({ [KUNCI_SIMPAN]: '{"versi":2,"selesai":{"1":1}}' }))).toEqual(SIMPANAN_KOSONG);
    expect(bacaSimpanan(null)).toEqual(SIMPANAN_KOSONG);
  });

  it('keeps only well-formed fields', () => {
    const s = bersihkanSimpanan({ versi: 1, selesai: { '1': 3, x: 2, '2': -1, '3': 1.5 }, dilangkau: [2, 2, 0, 'a'], bahasa: 'fr', senyap: 'ya' });
    expect(s).toEqual({ versi: 1, selesai: { '1': 3 }, dilangkau: [2] });
  });

  it('a storage that throws (private mode, quota) is harmless', () => {
    const rosak: Stor = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(bacaSimpanan(rosak)).toEqual(SIMPANAN_KOSONG);
    expect(tulisSimpanan(rosak, SIMPANAN_KOSONG)).toBe(false);
    expect(tulisSimpanan(undefined, SIMPANAN_KOSONG)).toBe(false);
  });
});
