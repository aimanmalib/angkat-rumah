import type { ConfigGame, Palet } from '../../config';
import { alfa, lampuMenyala, paletPada } from './warna';

/** Everything a drawing function needs for one frame. Built once per frame by `buatKonteks`. */
export interface Konteks {
  g: CanvasRenderingContext2D;
  cfg: ConfigGame;
  /** Palette at this scene's time of day. */
  p: Palet;
  masa: number;
  lampu: boolean;
  /** Tile size in base pixels. */
  s: number;
  /** Animation clock in ms. */
  t: number;
  /** False when motion is reduced: no sway, no ripples, no particles (PRD §4.4). */
  gerak: boolean;
}

export function buatKonteks(g: CanvasRenderingContext2D, cfg: ConfigGame, masa: number, t: number, gerak: boolean): Konteks {
  return { g, cfg, p: paletPada(cfg, masa), masa, lampu: lampuMenyala(cfg, masa), s: cfg.kanvas.petak, t: gerak ? t : 0, gerak };
}

/** Soft cast shadow, falling to the lower right (PRD §4.4), as an ellipse. */
export function bayang(k: Konteks, x: number, y: number, rx: number, ry: number, kuat = 0.32, putar = 0): void {
  const { g } = k;
  g.fillStyle = alfa(k.cfg.seni.isyarat.bayang, kuat * (1 - k.masa * 0.25));
  g.beginPath();
  g.ellipse(x, y, rx, ry, putar, 0, Math.PI * 2);
  g.fill();
}

/** Shadow offset for tall objects: longer towards dusk, like a lowering sun. */
export function ofsetBayang(k: Konteks): { x: number; y: number } {
  return { x: k.s * (0.12 + k.masa * 0.22), y: k.s * (0.08 + k.masa * 0.06) };
}

/** Slow sine in -1..1 with a period in ms; 0 when motion is reduced. */
export function ayun(k: Konteks, tempoh: number, fasa = 0): number {
  return k.gerak ? Math.sin((k.t / tempoh) * Math.PI * 2 + fasa) : 0;
}

export function bulat(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Rounded rectangle path (no fill), for wood and roof shapes. */
export function segiBulat(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
