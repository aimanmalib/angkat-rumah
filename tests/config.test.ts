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
