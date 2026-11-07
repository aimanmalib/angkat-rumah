import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import { semuaLevel } from '../../src/ui/levels';

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as {
  grid: { lajur_maks: number; baris_maks: number };
};

describe('bundled levels (import.meta.glob)', () => {
  const levels = semuaLevel(cfg.grid);

  it('loads at least L1 to L3, sorted, ids consecutive from 1', () => {
    expect(levels.length).toBeGreaterThanOrEqual(3);
    expect(levels.map((l) => l.id)).toEqual(levels.map((_, i) => i + 1));
  });

  it('every level name has a string', () => {
    for (const l of levels) expect(en).toHaveProperty([l.nama_kunci]);
  });
});
