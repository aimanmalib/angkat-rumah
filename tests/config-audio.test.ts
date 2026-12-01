import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NAMA_SFX, semakConfig, type ConfigGame } from '../src/config';

const cfg = JSON.parse(readFileSync(new URL('../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
const salin = (): ConfigGame => structuredClone(cfg);

describe('config audio (PRD §4.5, H7)', () => {
  it('ships at least six distinct effects, each file present in public/', () => {
    expect(NAMA_SFX.length).toBeGreaterThanOrEqual(6);
    for (const nama of NAMA_SFX) {
      for (const f of cfg.audio.sfx[nama]) expect(existsSync(new URL(`../public/${cfg.audio.laluan.slice(2)}${f}`, import.meta.url)), f).toBe(true);
    }
  });

  it('rejects a missing effect, a path instead of a file name, and a loop over the limit', () => {
    const a = salin();
    (a.audio.sfx as Partial<typeof a.audio.sfx>).kompang = [];
    expect(semakConfig(a).join()).toMatch(/audio\.sfx\.kompang/);
    const b = salin();
    b.audio.sfx.butang = ['../x.mp3'];
    expect(semakConfig(b).join()).toMatch(/audio\.sfx\.butang/);
    const c = salin();
    c.audio.muzik.bar = 100;
    expect(semakConfig(c).join()).toMatch(/gelung_maks_saat/);
    const d = salin();
    d.audio.laluan = 'https://cdn.example/audio/';
    expect(semakConfig(d).join()).toMatch(/audio\.laluan/);
    const e = salin();
    e.audio.volum_muzik = 2;
    expect(semakConfig(e).join()).toMatch(/volum_muzik/);
  });

  it('v1.3.7: the audio session is one of auto, ambient or playback', () => {
    expect(cfg.audio.sesi).toBe('playback');
    for (const ok of ['auto', 'ambient', 'playback'] as const) {
      const a = salin();
      a.audio.sesi = ok;
      expect(semakConfig(a)).toEqual([]);
    }
    const b = salin();
    (b.audio as { sesi: unknown }).sesi = 'media';
    expect(semakConfig(b).join()).toMatch(/audio\.sesi/);
    const c = salin();
    delete (c.audio as { sesi?: unknown }).sesi;
    expect(semakConfig(c).join()).toMatch(/audio\.sesi/);
  });
});
