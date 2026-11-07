import { muatConfig, type ConfigGame } from './config';
import { pilihBahasa, t, type Bahasa } from './i18n';

// P0 skeleton: proves config + i18n load and the canvas scales. The grey renderer arrives in P2a.
const kanvas = document.querySelector<HTMLCanvasElement>('#kanvas');
const status = document.querySelector<HTMLParagraphElement>('#status');
const bahasa: Bahasa = pilihBahasa(navigator.languages);

function lukis(c: HTMLCanvasElement, cfg: ConfigGame): void {
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const { lebar, tinggi } = cfg.kanvas;
  c.width = Math.round(lebar * dpr);
  c.height = Math.round(tinggi * dpr);
  const g = c.getContext('2d');
  if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = cfg.palet.pagi.tanah;
  g.fillRect(0, 0, lebar, tinggi);
  g.fillStyle = cfg.palet.pagi.langit;
  g.textAlign = 'center';
  g.font = '700 56px system-ui, sans-serif';
  g.fillText(t(bahasa, 'app.tajuk'), lebar / 2, tinggi / 2);
  g.font = '400 22px system-ui, sans-serif';
  g.fillText(t(bahasa, 'app.baris'), lebar / 2, tinggi / 2 + 44);
}

async function mula(): Promise<void> {
  document.documentElement.lang = bahasa;
  document.title = t(bahasa, 'app.tajuk');
  if (!kanvas) return;
  kanvas.setAttribute('aria-label', t(bahasa, 'app.kanvas_label'));
  if (status) status.textContent = t(bahasa, 'app.memuat');
  try {
    const cfg = await muatConfig();
    lukis(kanvas, cfg);
    if (status) status.textContent = '';
  } catch (e) {
    console.error(e);
    if (status) status.textContent = t(bahasa, 'app.ralat_muat');
  }
}

void mula();
