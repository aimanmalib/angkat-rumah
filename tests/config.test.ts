import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { semakConfig } from '../src/config';

const configFail = JSON.parse(readFileSync(new URL('../public/config/game.json', import.meta.url), 'utf8')) as unknown;

describe('public/config/game.json', () => {
  it('passes semakConfig', () => {
    expect(semakConfig(configFail)).toEqual([]);
  });
});

describe('semakConfig', () => {
  it('rejects a non-object', () => {
    expect(semakConfig(null)).not.toEqual([]);
  });

  it('flags a bad palette colour', () => {
    const rosak = structuredClone(configFail) as { palet: { pagi: { air: string } } };
    rosak.palet.pagi.air = 'teal';
    expect(semakConfig(rosak).join()).toMatch(/palet\.pagi\.air/);
  });

  it('needs a frame corner of zero or more pixels (v1.3.4)', () => {
    for (const nilai of [undefined, -1, Number.NaN, '40']) {
      const rosak = structuredClone(configFail) as { sentuhan: { sudut_bingkai_px?: unknown } };
      rosak.sentuhan.sudut_bingkai_px = nilai;
      expect(semakConfig(rosak).join()).toMatch(/sentuhan/);
    }
    const kosong = structuredClone(configFail) as { sentuhan: { sudut_bingkai_px: number } };
    kosong.sentuhan.sudut_bingkai_px = 0;
    expect(semakConfig(kosong)).toEqual([]);
  });

  it('caps the frame corner at two buttons and needs a gap between controls (v1.3.5)', () => {
    const sentuhan = (ubah: Record<string, unknown>): string[] => {
      const c = structuredClone(configFail) as { sentuhan: Record<string, unknown> };
      Object.assign(c.sentuhan, ubah);
      return semakConfig(c);
    };
    // sasaran_min_px is 44, so the cap is 88.
    expect(sentuhan({ sudut_bingkai_px: 88 })).toEqual([]);
    expect(sentuhan({ sudut_bingkai_px: 89 }).join()).toMatch(/sentuhan/);
    expect(sentuhan({ sudut_bingkai_px: 400 }).join()).toMatch(/sentuhan/);
    expect(sentuhan({ sudut_bingkai_px: Number.POSITIVE_INFINITY }).join()).toMatch(/sentuhan/);
    for (const jarak of [undefined, 0, -8, '8']) expect(sentuhan({ jarak_min_px: jarak }).join()).toMatch(/sentuhan/);
  });
});

describe('semakConfig refusal time and art values', () => {
  it('flags a missing refusal time', () => {
    const rosak = structuredClone(configFail) as { masa_ms: { tolak?: number } };
    delete rosak.masa_ms.tolak;
    expect(semakConfig(rosak).join()).toMatch(/masa_ms\.tolak/);
  });

  it('flags a bad signal colour, an empty skin list and a title time outside 0..1', () => {
    const rosak = structuredClone(configFail) as { seni: { isyarat: { salah: string }; kulit: string[]; masa_hari_tajuk: number } };
    rosak.seni.isyarat.salah = 'red';
    rosak.seni.kulit = [];
    rosak.seni.masa_hari_tajuk = 1.5;
    const s = semakConfig(rosak).join();
    expect(s).toMatch(/seni\.isyarat\.salah/);
    expect(s).toMatch(/seni\.kulit/);
    expect(s).toMatch(/seni\.masa_hari_tajuk/);
  });

  it('flags a missing art section', () => {
    const rosak = structuredClone(configFail) as { seni?: unknown };
    delete rosak.seni;
    expect(semakConfig(rosak).join()).toMatch(/seni tiada/);
  });
});

describe('semakConfig tradition sources (D17)', () => {
  it('needs three https sources and an https repository link', () => {
    const rosak = structuredClone(configFail) as { tradisi: { repo: string; sumber: { id: string; nama: string; url: string }[] } };
    rosak.tradisi.sumber.pop();
    rosak.tradisi.repo = 'http://example.test';
    const s = semakConfig(rosak).join();
    expect(s).toMatch(/tradisi\.sumber mesti 3/);
    expect(s).toMatch(/tradisi\.repo/);
    const kosong = structuredClone(configFail) as { tradisi?: unknown };
    delete kosong.tradisi;
    expect(semakConfig(kosong).join()).toMatch(/tradisi tiada/);
    const url = structuredClone(configFail) as { tradisi: { sumber: { url: string }[] } };
    url.tradisi.sumber[1]!.url = 'ftp://x';
    expect(semakConfig(url).join()).toMatch(/tradisi\.sumber\[1\]/);
  });
});

describe('semakConfig page and link preview (v1.3.6, D-63)', () => {
  it('needs an https page, an https preview image with its size, and a #rrggbb theme colour', () => {
    const rosak = structuredClone(configFail) as {
      laman: { url: string; imej_sosial: { url: string; lebar: number; tinggi: number }; warna_tema: string };
    };
    rosak.laman.url = 'http://example.test/';
    rosak.laman.imej_sosial.lebar = 0;
    rosak.laman.warna_tema = 'dark';
    const s = semakConfig(rosak).join();
    expect(s).toMatch(/laman\.url/);
    expect(s).toMatch(/laman\.imej_sosial/);
    expect(s).toMatch(/laman\.warna_tema/);
    const kosong = structuredClone(configFail) as { laman?: unknown };
    delete kosong.laman;
    expect(semakConfig(kosong).join()).toMatch(/laman tiada/);
  });
});

describe('semakConfig motion values (P6)', () => {
  it('flags a missing juice block, a bad juice number and a bad leaf colour', () => {
    const tiada = structuredClone(configFail) as { juice?: unknown };
    delete tiada.juice;
    expect(semakConfig(tiada).join()).toMatch(/juice tiada/);
    const rosak = structuredClone(configFail) as { juice: { debu_ms: number; daun_warna: string[] }; masa_ms: { pusing: number } };
    rosak.juice.debu_ms = 0;
    rosak.juice.daun_warna = ['green'];
    rosak.masa_ms.pusing = -1;
    const s = semakConfig(rosak).join();
    expect(s).toMatch(/juice\.debu_ms/);
    expect(s).toMatch(/juice\.daun_warna/);
    expect(s).toMatch(/masa_ms\.pusing/);
  });
});

describe('semakConfig parts (v1.3.0)', () => {
  it('needs parts that start at level 1, rise, and name an i18n key', () => {
    const tanpa = { ...(configFail as object), bahagian: undefined };
    expect(semakConfig(tanpa).join()).toMatch(/bahagian mesti senarai/);
    const bukanSatu = { ...(configFail as object), bahagian: [{ dari: 2, nama_kunci: 'bahagian.1' }] };
    expect(semakConfig(bukanSatu).join()).toMatch(/bahagian\[0\]\.dari/);
    const turun = { ...(configFail as object), bahagian: [{ dari: 1, nama_kunci: 'a' }, { dari: 1, nama_kunci: 'b' }] };
    expect(semakConfig(turun).join()).toMatch(/bahagian\[1\]\.dari/);
    const tanpaNama = { ...(configFail as object), bahagian: [{ dari: 1, nama_kunci: '' }] };
    expect(semakConfig(tanpaNama).join()).toMatch(/bahagian\[0\] perlu/);
  });
});
