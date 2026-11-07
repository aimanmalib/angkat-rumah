import type { ConfigGame } from '../config';
import type { Grid, Koordinat } from '../rules';

/** Canvas geometry shared by every screen: grid placement on the 960×540 board and DPR-aware letterboxing. */

/** Top-left of the grid in base canvas pixels; the grid is centred on the 960×540 board. */
export function asalGrid(cfg: ConfigGame, grid: Grid): Koordinat {
  const p = cfg.kanvas.petak;
  return { x: Math.round((cfg.kanvas.lebar - grid.lebar * p) / 2), y: Math.round((cfg.kanvas.tinggi - grid.tinggi * p) / 2) };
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

/**
 * Title scene sizing: the canvas fills `kotak` completely and the 960×540 scene is scaled to cover it, centred (edges of the
 * paddy are cropped on tall screens; the house in the middle always shows). Returns the backing-store transform.
 */
export function saizPenuh(
  c: HTMLCanvasElement,
  cfg: ConfigGame,
  kotak: { lebar: number; tinggi: number },
  dpr: number,
): { skala: number; x: number; y: number } {
  const cssW = Math.max(1, Math.floor(kotak.lebar));
  const cssH = Math.max(1, Math.floor(kotak.tinggi));
  c.style.width = `${cssW}px`;
  c.style.height = `${cssH}px`;
  c.width = Math.round(cssW * dpr);
  c.height = Math.round(cssH * dpr);
  const skala = Math.max(c.width / cfg.kanvas.lebar, c.height / cfg.kanvas.tinggi);
  return { skala, x: (c.width - cfg.kanvas.lebar * skala) / 2, y: (c.height - cfg.kanvas.tinggi * skala) / 2 };
}
