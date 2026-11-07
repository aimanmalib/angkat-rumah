import { muatConfig } from './config';
import { pilihBahasa, t, type Bahasa } from './i18n';
import { mulaPermainan } from './ui/skrin';
import { semuaLevel } from './ui/levels';

const bahasa: Bahasa = pilihBahasa(navigator.languages);

async function mula(): Promise<void> {
  document.documentElement.lang = bahasa;
  document.title = t(bahasa, 'app.tajuk');
  const kanvas = document.querySelector<HTMLCanvasElement>('#kanvas');
  const petunjuk = document.querySelector<HTMLParagraphElement>('#petunjuk');
  kanvas?.setAttribute('aria-label', t(bahasa, 'app.kanvas_label'));
  if (petunjuk) petunjuk.textContent = t(bahasa, 'app.memuat');
  try {
    const cfg = await muatConfig();
    mulaPermainan(cfg, semuaLevel(cfg.grid), bahasa);
  } catch (e) {
    console.error(e);
    if (petunjuk) petunjuk.textContent = t(bahasa, 'app.ralat_muat');
  }
}

void mula();
