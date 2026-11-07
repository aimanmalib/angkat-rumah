import { KUNCI_PALET, type ConfigGame, type Palet } from '../../config';

/**
 * Colour maths for the art (PRD §4.4). Pure: no DOM, so the time-of-day palette is unit tested.
 * Every base colour comes from config; this file only mixes them.
 */

type Rgb = [number, number, number];

export function keRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function keHex([r, g, b]: Rgb): string {
  const h = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** Linear mix of two #rrggbb colours; `t` is clamped to 0..1. */
export function campur(a: string, b: string, t: number): string {
  const k = Math.min(1, Math.max(0, t));
  const x = keRgb(a);
  const y = keRgb(b);
  return keHex([x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k]);
}

/** Darker (t > 0 towards black) or lighter (t < 0 towards white) shade of a colour. */
export function teduh(warna: string, t: number): string {
  return t >= 0 ? campur(warna, '#000000', t) : campur(warna, '#ffffff', -t);
}

/** `rgba()` string for a #rrggbb colour. */
export function alfa(warna: string, a: number): string {
  const [r, g, b] = keRgb(warna);
  return `rgba(${r}, ${g}, ${b}, ${Math.min(1, Math.max(0, a))})`;
}

/** The palette at a time of day: 0 = morning (`palet.pagi`), 1 = dusk (`palet.senja`). */
export function paletPada(cfg: ConfigGame, masa: number): Palet {
  const p = {} as Palet;
  for (const k of KUNCI_PALET) p[k] = campur(cfg.palet.pagi[k], cfg.palet.senja[k], masa);
  return p;
}

/** True when house lamps and lanterns are lit (PRD §4.4: above `lampu_mulai`, 0.7). */
export function lampuMenyala(cfg: ConfigGame, masa: number): boolean {
  return masa > cfg.lampu_mulai;
}

/** Deterministic 0..1 noise for a tile, so decoration never flickers between frames or reloads. */
export function rawak(x: number, y: number, benih = 0): number {
  let h = (x * 374761393 + y * 668265263 + benih * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Picks an entry of a non-empty list from a 0..1 value. */
export function pilih<T>(senarai: readonly T[], r: number): T {
  return senarai[Math.min(senarai.length - 1, Math.floor(r * senarai.length))]!;
}
