import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { muatConfig } from '../src/config';

// D-37: public/awal.js starts the config download before the bundle; muatConfig takes that promise once, else fetches.
const teks = readFileSync(new URL('../public/config/game.json', import.meta.url), 'utf8');
const w = globalThis as { __configAwal?: Promise<Response | null> };

afterEach(() => {
  vi.unstubAllGlobals();
  delete w.__configAwal;
});

describe('muatConfig early download', () => {
  it('uses the early download and does not fetch again', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    w.__configAwal = Promise.resolve(new Response(teks, { status: 200 }));
    expect((await muatConfig()).versi).toBe(1);
    expect(f).not.toHaveBeenCalled();
    expect(w.__configAwal).toBeUndefined();
  });

  it('falls back to its own fetch when the early download failed', async () => {
    const f = vi.fn(async () => new Response(teks, { status: 200 }));
    vi.stubGlobal('fetch', f);
    w.__configAwal = Promise.resolve(null);
    expect((await muatConfig()).versi).toBe(1);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('ignores the early download for another URL', async () => {
    const f = vi.fn(async () => new Response(teks, { status: 200 }));
    vi.stubGlobal('fetch', f);
    w.__configAwal = Promise.resolve(new Response('{}', { status: 200 }));
    await muatConfig('./lain.json');
    expect(f).toHaveBeenCalledWith('./lain.json', { cache: 'no-cache' });
  });
});
