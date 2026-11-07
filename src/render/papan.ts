import type { ConfigGame, PaletKelabu } from '../config';
import { PETAK_RENDAH, petakTapak, type Grid, type Koordinat, type Tapak } from '../rules';
import type { Aliran } from '../ui/aliran';
import { pratontonPusing } from '../ui/aliran';

/**
 * P2a grey renderer (PRD §4.1). Shapes only, flat greys from `palet_kelabu` in config.
 * The art direction of §4.4 replaces this in `src/render/seni/` (P3); keep this file free of art.
 */

export interface Pandangan {
  /** True while a rotate button is hovered, focused or held: draw the rotation destination (PRD §4.2). */
  sorotPusing: boolean;
}

/** Top-left of the grid in base canvas pixels; the grid is centred on the 960×540 board. */
export function asalGrid(cfg: ConfigGame, grid: Grid): Koordinat {
  const p = cfg.kanvas.petak;
  return { x: Math.round((cfg.kanvas.lebar - grid.lebar * p) / 2), y: Math.round((cfg.kanvas.tinggi - grid.tinggi * p) / 2) };
}

function petak(g: CanvasRenderingContext2D, o: Koordinat, s: number, k: Koordinat, warna: string, sisip = 0): void {
  g.fillStyle = warna;
  g.fillRect(o.x + k.x * s + sisip, o.y + k.y * s + sisip, s - sisip * 2, s - sisip * 2);
}

function lukisPetakGrid(g: CanvasRenderingContext2D, w: PaletKelabu, o: Koordinat, s: number, aksara: string, k: Koordinat): void {
  const x = o.x + k.x * s;
  const y = o.y + k.y * s;
  const tengah = { x: x + s / 2, y: y + s / 2 };
  petak(g, o, s, k, aksara === '~' || aksara === '=' ? w.air : w.tanah);
  g.fillStyle = aksara === '=' ? w.titi : PETAK_RENDAH.has(aksara) ? w.rendah : w.tinggi;
  switch (aksara) {
    case '#':
    case 'H':
      petak(g, o, s, k, w.tinggi, s * 0.06);
      break;
    case 'T':
      g.fillRect(tengah.x - s * 0.12, tengah.y - s * 0.12, s * 0.24, s * 0.24);
      break;
    case 'P':
      g.beginPath();
      g.arc(tengah.x, tengah.y, s * 0.32, 0, Math.PI * 2);
      g.fill();
      break;
    case 'f':
      for (const dy of [0.35, 0.6]) g.fillRect(x + s * 0.05, y + s * dy, s * 0.9, s * 0.08);
      for (const dx of [0.15, 0.8]) g.fillRect(x + s * dx, y + s * 0.25, s * 0.06, s * 0.5);
      break;
    case 'c':
      g.beginPath();
      g.ellipse(tengah.x, tengah.y, s * 0.18, s * 0.14, 0, 0, Math.PI * 2);
      g.fill();
      break;
    case 'b':
      g.beginPath();
      g.arc(tengah.x - s * 0.12, tengah.y + s * 0.05, s * 0.18, 0, Math.PI * 2);
      g.arc(tengah.x + s * 0.12, tengah.y + s * 0.05, s * 0.18, 0, Math.PI * 2);
      g.fill();
      break;
    case '=':
      for (const dy of [0.15, 0.45, 0.75]) g.fillRect(x + s * 0.1, y + s * dy, s * 0.8, s * 0.12);
      break;
  }
  g.strokeStyle = w.garis;
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
}

function garisTapak(g: CanvasRenderingContext2D, o: Koordinat, s: number, t: Tapak, warna: string, putus: boolean): void {
  const lebar = t.orientasi === 'mendatar' ? 4 : 2;
  const tinggi = t.orientasi === 'mendatar' ? 2 : 4;
  g.save();
  g.strokeStyle = warna;
  g.lineWidth = 4;
  g.setLineDash(putus ? [10, 8] : []);
  g.strokeRect(o.x + t.x * s + 3, o.y + t.y * s + 3, lebar * s - 6, tinggi * s - 6);
  g.restore();
}

function lukisRumah(g: CanvasRenderingContext2D, cfg: ConfigGame, o: Koordinat, s: number, t: Tapak): void {
  const w = cfg.palet_kelabu;
  for (const p of petakTapak(t)) {
    g.globalAlpha = p.kaki ? 1 : cfg.lantai_alpha;
    petak(g, o, s, p, p.kaki ? w.kaki : w.lantai, 2);
    g.globalAlpha = 1;
    if (p.kaki) {
      g.fillStyle = w.pengusung;
      g.beginPath();
      g.arc(o.x + p.x * s + s / 2, o.y + p.y * s + s / 2, s * 0.16, 0, Math.PI * 2);
      g.fill();
    }
  }
  garisTapak(g, o, s, t, w.garis_rumah, false);
}

function lukisSalah(g: CanvasRenderingContext2D, cfg: ConfigGame, o: Koordinat, s: number, t: Tapak, salah: readonly Koordinat[]): void {
  g.globalAlpha = cfg.lantai_alpha;
  for (const k of salah) petak(g, o, s, k, cfg.palet_kelabu.salah, 4);
  g.globalAlpha = 1;
  garisTapak(g, o, s, t, cfg.palet_kelabu.salah, true);
}

/** Draws the whole board in base coordinates (the caller sets the DPR/letterbox transform). */
export function lukisPapan(g: CanvasRenderingContext2D, cfg: ConfigGame, a: Aliran, pandangan: Pandangan): void {
  const w = cfg.palet_kelabu;
  const { grid, tapak, level } = a.keadaan;
  const s = cfg.kanvas.petak;
  const o = asalGrid(cfg, grid);
  g.fillStyle = w.latar;
  g.fillRect(0, 0, cfg.kanvas.lebar, cfg.kanvas.tinggi);
  grid.baris.forEach((baris, y) => {
    for (let x = 0; x < baris.length; x++) lukisPetakGrid(g, w, o, s, baris[x]!, { x, y });
  });
  garisTapak(g, o, s, level.sasaran, w.sasaran, true);
  lukisRumah(g, cfg, o, s, tapak);
  if (pandangan.sorotPusing && a.skrin === 'main') {
    const p = pratontonPusing(a.keadaan);
    if (p.sah) garisTapak(g, o, s, p.tapak, w.pratonton, true);
    else lukisSalah(g, cfg, o, s, p.tapak, p.petakSalah);
  }
  if (a.tolakan) lukisSalah(g, cfg, o, s, a.tolakan.tapak, a.tolakan.petakSalah);
}

/**
 * Sizes the canvas to the largest 16:9 box inside `kotak` (CSS px) and sets the backing store for the device pixel ratio.
 * Returns the transform scale from base pixels to backing-store pixels.
 */
export function saizKanvas(c: HTMLCanvasElement, cfg: ConfigGame, kotak: { lebar: number; tinggi: number }, dpr: number): number {
  const { lebar, tinggi } = cfg.kanvas;
  const skala = Math.max(0.1, Math.min(kotak.lebar / lebar, kotak.tinggi / tinggi));
  const cssW = Math.floor(lebar * skala);
  const cssH = Math.floor(tinggi * skala);
  c.style.width = `${cssW}px`;
  c.style.height = `${cssH}px`;
  c.width = Math.round(cssW * dpr);
  c.height = Math.round(cssH * dpr);
  return (cssW * dpr) / lebar;
}
