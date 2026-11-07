import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../src/i18n/en.json';

/**
 * PRD H5: 100% of UI strings live in the language files. This scans every source file under src/ for string
 * literals that read like UI text (a capitalised word followed by more words) and for i18n keys that do not exist.
 */
const akar = new URL('../src/', import.meta.url);
const fail = readdirSync(akar, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'));

const LITERAL = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
const AYAT_UI = /^[A-Z][a-z]+\s+[A-Za-z]/;
const KUNCI = /^[a-z]+(\.[a-z0-9_]+)+$/;

function literal(teks: string): string[] {
  const tanpaKomen = teks.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  return [...tanpaKomen.matchAll(LITERAL)].map((m) => m[1] ?? m[2] ?? m[3] ?? '');
}

describe('UI text only in i18n (H5)', () => {
  it('finds the source files', () => {
    expect(fail.length).toBeGreaterThan(10);
  });

  it('no sentence-like literal in src/', () => {
    const salah: string[] = [];
    for (const f of fail) {
      for (const s of literal(readFileSync(new URL(f, akar), 'utf8'))) if (AYAT_UI.test(s)) salah.push(`${f}: ${s}`);
    }
    expect(salah).toEqual([]);
  });

  it('every dotted key literal exists in en.json', () => {
    const salah: string[] = [];
    for (const f of fail) {
      for (const s of literal(readFileSync(new URL(f, akar), 'utf8'))) {
        if (KUNCI.test(s) && !s.includes('${') && !(s in en)) salah.push(`${f}: ${s}`);
      }
    }
    expect(salah).toEqual([]);
  });
});
