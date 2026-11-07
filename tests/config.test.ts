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

describe('semakConfig P2a fields', () => {
  it('flags a bad grey colour and a missing refusal time', () => {
    const rosak = structuredClone(configFail) as { palet_kelabu: { salah: string }; masa_ms: { tolak?: number } };
    rosak.palet_kelabu.salah = 'red';
    delete rosak.masa_ms.tolak;
    const s = semakConfig(rosak).join();
    expect(s).toMatch(/palet_kelabu\.salah/);
    expect(s).toMatch(/masa_ms\.tolak/);
  });
});
