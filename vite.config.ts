import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import type { ConfigLaman } from './src/config';
import { kepalaLaman, suntikKepala } from './tools/kepala-laman';

const baca = (laluan: string): string => readFileSync(new URL(laluan, import.meta.url), 'utf8');

/**
 * v1.3.6 (D-63): favicon (the README logo) and link-preview tags written into index.html at build time. The values live in
 * config `laman` and the texts in i18n `laman.*` (EN, the page's language); tools/kepala-laman.ts builds the tags.
 */
function kepala(): Plugin {
  return {
    name: 'angkat-rumah:kepala-laman',
    transformIndexHtml(html) {
      const { laman } = JSON.parse(baca('./public/config/game.json')) as { laman: ConfigLaman };
      const en = JSON.parse(baca('./src/i18n/en.json')) as Record<string, string | undefined>;
      const t = (kunci: string): string => {
        const v = en[kunci];
        if (!v) throw new Error(`src/i18n/en.json has no ${kunci}`);
        return v;
      };
      const teks = { tajuk: t('app.tajuk'), penerangan: t('laman.penerangan'), imej_alt: t('laman.imej_alt') };
      return suntikKepala(html, kepalaLaman(laman, teks, baca('./docs/readme/logo.svg')));
    },
  };
}

// base './' = the build works from any subfolder (itch.io zip, staging token path).
export default defineConfig({
  base: './',
  plugins: [kepala()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    sourcemap: false,
  },
});
