import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../public/config/game.json';
import en from '../src/i18n/en.json';
import { ikonDataUri, kepalaLaman, lepas, PENANDA, suntikKepala } from '../tools/kepala-laman';

// v1.3.6 (D-63): the favicon and link-preview tags that vite.config.ts writes into index.html at build time.

const logo = readFileSync(new URL('../docs/readme/logo.svg', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const shots = JSON.parse(readFileSync(new URL('../tools/shots/shots.json', import.meta.url), 'utf8')) as {
  sosial: { fail: string; lebar: number; tinggi: number };
};
const teks = { tajuk: en['app.tajuk'], penerangan: en['laman.penerangan'], imej_alt: en['laman.imej_alt'] };

describe('page head (v1.3.6, D-63)', () => {
  it('index.html holds the marker once and no icon of its own', () => {
    expect(html.split(PENANDA).length).toBe(2);
    expect(html).not.toMatch(/rel="icon"/);
  });

  it('writes the link-preview tags from config laman and the EN texts', () => {
    const k = kepalaLaman(config.laman, teks, logo);
    expect(k).toContain(`<meta property="og:image" content="${config.laman.imej_sosial.url}" />`);
    expect(k).toContain(`<meta property="og:url" content="${config.laman.url}" />`);
    expect(k).toContain(`<meta property="og:image:width" content="${config.laman.imej_sosial.lebar}" />`);
    expect(k).toContain(`<meta property="og:title" content="${en['app.tajuk']}" />`);
    expect(k).toContain(`<meta name="description" content="${lepas(en['laman.penerangan'])}" />`);
    expect(k).toContain(`<meta name="theme-color" content="${config.laman.warna_tema}" />`);
    expect(k).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });

  it('points og:image at the pnpm shots card, its size, pinned to a release tag', () => {
    const S = shots.sosial;
    const pola = new RegExp(`^https://raw\\.githubusercontent\\.com/aimanmalib/angkat-rumah/v\\d+\\.\\d+\\.\\d+/docs/media/${S.fail.replace('.', '\\.')}$`);
    expect(config.laman.imej_sosial.url).toMatch(pola);
    expect([config.laman.imej_sosial.lebar, config.laman.imej_sosial.tinggi]).toEqual([S.lebar, S.tinggi]);
    expect(readFileSync(new URL(`../docs/media/${S.fail}`, import.meta.url)).length).toBeGreaterThan(10_000);
  });

  it('makes the icon the logo as an SVG data URI, without its title, quotes or spaces', () => {
    const uri = ikonDataUri(logo);
    expect(uri.startsWith('data:image/svg+xml,')).toBe(true);
    expect(uri).not.toMatch(/["'\s<>#]/);
    const svg = decodeURIComponent(uri.slice('data:image/svg+xml,'.length));
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512">/);
    expect(svg).not.toMatch(/<title|<!--|aria-|role=/);
    expect(svg).toContain('fill="#1c1915"');
    expect(svg.endsWith('</svg>')).toBe(true);
  });

  it('escapes attribute values', () => {
    expect(lepas('a "b" & <c>')).toBe('a &quot;b&quot; &amp; &lt;c&gt;');
    const k = kepalaLaman(config.laman, { ...teks, penerangan: 'x" onload="y' }, logo);
    expect(k).toContain('content="x&quot; onload=&quot;y"');
  });

  it('refuses a page without the marker, and inserts the head as written', () => {
    expect(() => suntikKepala('<head></head>', 'x')).toThrow(/marker/);
    expect(suntikKepala(`a${PENANDA}b`, '$&')).toBe('a$&b');
  });
});
