import type { ConfigLaman } from '../src/config';

/**
 * v1.3.6 (D-63): the page head of the browser build, outside the game itself: a favicon drawn from the README logo and the
 * link-preview tags (Open Graph, Twitter) that chat apps and social sites read when someone shares the Pages link. Pure:
 * vite.config.ts reads config `laman`, the i18n `laman.*` texts and `docs/readme/logo.svg`, and puts the result in place of
 * `PENANDA` in index.html. Nothing here is fetched by the game: the icon is a data URI, so the zip gains no file (and the
 * browser asks for no /favicon.ico), and the two URLs are only read by link-preview crawlers.
 */

export const PENANDA = '<!-- kepala-laman -->';

export interface TeksKepala {
  tajuk: string;
  penerangan: string;
  imej_alt: string;
}

const LEPAS: Record<string, string> = { '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' };

/** Escapes a value for a double-quoted HTML attribute. */
export function lepas(s: string): string {
  return s.replace(/[&"<>]/g, (c) => LEPAS[c] ?? c);
}

/** The logo as a favicon data URI: comments, the title and the labelling attributes dropped, then percent-encoded. */
export function ikonDataUri(svg: string): string {
  const ringkas = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<title[\s\S]*?<\/title>/g, '')
    .replace(/\s(?:role|aria-labelledby)="[^"]*"/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
  return `data:image/svg+xml,${encodeURIComponent(ringkas)}`;
}

/** The tags that replace `PENANDA`, one per line. */
export function kepalaLaman(laman: ConfigLaman, teks: TeksKepala, logoSvg: string): string {
  const meta = (jenis: 'name' | 'property', kunci: string, nilai: string | number): string =>
    `<meta ${jenis}="${kunci}" content="${lepas(String(nilai))}" />`;
  const i = laman.imej_sosial;
  return [
    `<link rel="icon" type="image/svg+xml" href="${ikonDataUri(logoSvg)}" />`,
    meta('name', 'description', teks.penerangan),
    meta('name', 'theme-color', laman.warna_tema),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', teks.tajuk),
    meta('property', 'og:title', teks.tajuk),
    meta('property', 'og:description', teks.penerangan),
    meta('property', 'og:url', laman.url),
    meta('property', 'og:image', i.url),
    meta('property', 'og:image:width', i.lebar),
    meta('property', 'og:image:height', i.tinggi),
    meta('property', 'og:image:alt', teks.imej_alt),
    meta('name', 'twitter:card', 'summary_large_image'),
  ].join('\n    ');
}

/** Puts the head in place of the marker; a missing marker fails the build instead of shipping a page without it. */
export function suntikKepala(html: string, kepala: string): string {
  if (!html.includes(PENANDA)) throw new Error(`index.html has no ${PENANDA} marker`);
  return html.replace(PENANDA, () => kepala);
}
