import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import { perintahDariData } from '../../src/ui/input';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

describe('index.html controls', () => {
  it('every data-perintah parses', () => {
    const nilai = [...html.matchAll(/data-perintah="([^"]+)"/g)].map((m) => m[1]!);
    expect(nilai.length).toBeGreaterThanOrEqual(9);
    for (const n of nilai) expect(perintahDariData(n), n).not.toBeNull();
  });

  it('every data-kunci has an icon and a label in i18n', () => {
    for (const [, k] of html.matchAll(/data-kunci="([^"]+)"/g)) {
      expect(en).toHaveProperty([`ikon.${k}`]);
      expect(en).toHaveProperty([`butang.${k}`]);
    }
  });

  it('holds no visible UI text (strings live in i18n)', () => {
    const badan = html.slice(html.indexOf('<body>'), html.indexOf('</body>'));
    const teks = badan.replace(/<[^>]+>/g, '').trim();
    expect(teks).toBe('');
  });

  it('the canvas blocks browser touch gestures', () => {
    const css = readFileSync(new URL('../../src/gaya.css', import.meta.url), 'utf8');
    expect(css).toMatch(/#kanvas\s*\{[^}]*touch-action:\s*none/);
    expect(css).not.toMatch(/backdrop-filter|filter:\s*blur/);
  });
});
