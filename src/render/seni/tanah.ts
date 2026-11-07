import type { Grid, Koordinat } from '../../rules';
import { petakDi } from '../../rules';
import { lapisanTetap } from '../lapisan';
import { ayun, type Konteks } from './konteks';
import { alfa, campur, rawak, teduh } from './warna';

/** Ground layer (PRD §4.4): paddy field around the board, olive ground, water with slow ripples, plank footbridges. */

const AIR = new Set(['~', '=']);

/** Paddy field filling the whole canvas: rows of thin lines, with dikes every few tiles. */
export function lukisSawah(k: Konteks, lebar: number, tinggi: number, o: Koordinat): void {
  const kunci = `${k.p.sawah}${k.p.tanah}|${lebar}x${tinggi}|${o.x},${o.y}`;
  lapisanTetap(k.g, 'sawah', kunci, (g) => sawah(g, k, lebar, tinggi, o));
}

function sawah(g: CanvasRenderingContext2D, k: Konteks, lebar: number, tinggi: number, o: Koordinat): void {
  const { p, s } = k;
  g.fillStyle = teduh(p.sawah, 0.12);
  g.fillRect(0, 0, lebar, tinggi);
  // Rows of young paddy: short dashes so the field reads as planted, not striped.
  g.strokeStyle = alfa(teduh(p.sawah, -0.18), 0.55);
  g.lineWidth = 1.4;
  const jarak = s / 6;
  for (let y = (o.y % jarak) + jarak / 2; y < tinggi; y += jarak) {
    g.setLineDash([s / 10, s / 14]);
    g.lineDashOffset = rawak(Math.round(y), 3) * s;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(lebar, y);
    g.stroke();
  }
  g.setLineDash([]);
  // Dikes (batas) on a 3-tile rhythm aligned with the board, so the board looks cut out of the same land.
  g.fillStyle = teduh(p.tanah, 0.05);
  const langkah = s * 3;
  for (let x = o.x % langkah; x < lebar; x += langkah) g.fillRect(x - 2, 0, 4, tinggi);
  for (let y = o.y % langkah; y < tinggi; y += langkah) g.fillRect(0, y - 2, lebar, 4);
}

function tepiAir(k: Konteks, grid: Grid, x: number, y: number, px: number, py: number): void {
  const { g, s, p } = k;
  const sisi: [number, number, number, number, number, number][] = [
    [0, -1, px, py, s, 4],
    [0, 1, px, py + s - 4, s, 4],
    [-1, 0, px, py, 4, s],
    [1, 0, px + s - 4, py, 4, s],
  ];
  g.fillStyle = teduh(p.tanah, 0.3);
  for (const [dx, dy, rx, ry, rw, rh] of sisi) {
    const jiran = petakDi(grid, { x: x + dx, y: y + dy });
    if (jiran !== undefined && !AIR.has(jiran)) g.fillRect(rx, ry, rw, rh);
  }
}

function lukisAir(k: Konteks, x: number, y: number, px: number, py: number): void {
  const { g, s, p, cfg } = k;
  g.fillStyle = p.air;
  g.fillRect(px, py, s, s);
  // Ripples: two short light arcs per tile drifting slowly (period `seni.riak_ms`).
  g.strokeStyle = alfa(teduh(p.air, -0.35), 0.5);
  g.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    const r = rawak(x, y, i + 7);
    const fasa = ayun(k, cfg.seni.riak_ms, r * 6.28);
    const cx = px + s * (0.25 + 0.5 * r) + fasa * s * 0.06;
    const cy = py + s * (0.3 + 0.4 * i);
    g.beginPath();
    g.moveTo(cx - s * 0.12, cy);
    g.quadraticCurveTo(cx, cy - s * 0.05, cx + s * 0.12, cy);
    g.stroke();
  }
}

function lukisTiti(k: Konteks, grid: Grid, x: number, y: number, px: number, py: number): void {
  const { g, s, p } = k;
  // Planks lie across the direction of travel: water to the left/right means the bridge runs up-down.
  const sungaiMendatar = AIR.has(petakDi(grid, { x: x - 1, y }) ?? '') || AIR.has(petakDi(grid, { x: x + 1, y }) ?? '');
  const kayu = campur(p.kayu, p.pagar, 0.35);
  g.save();
  g.translate(px + s / 2, py + s / 2);
  if (!sungaiMendatar) g.rotate(Math.PI / 2);
  // Two stringers, then five boards with nail dots.
  g.fillStyle = teduh(kayu, 0.45);
  g.fillRect(-s * 0.36, -s / 2, s * 0.07, s);
  g.fillRect(s * 0.29, -s / 2, s * 0.07, s);
  for (let i = 0; i < 5; i++) {
    const by = -s / 2 + i * (s / 5) + 1.5;
    g.fillStyle = teduh(kayu, rawak(x, y, i) * 0.18);
    g.fillRect(-s * 0.42, by, s * 0.84, s / 5 - 3);
    g.fillStyle = teduh(kayu, 0.55);
    g.fillRect(-s * 0.33, by + s * 0.07, 2, 2);
    g.fillRect(s * 0.31, by + s * 0.07, 2, 2);
  }
  g.restore();
}

function lukisTanah(k: Konteks, x: number, y: number, px: number, py: number): void {
  const { g, s, p } = k;
  g.fillStyle = teduh(p.tanah, (rawak(x, y) - 0.5) * 0.08);
  g.fillRect(px, py, s, s);
  // A few grass tufts, fixed per tile.
  g.strokeStyle = alfa(teduh(p.tanah, -0.22), 0.6);
  g.lineWidth = 1.2;
  const n = Math.floor(rawak(x, y, 2) * 3);
  for (let i = 0; i < n; i++) {
    const tx = px + s * (0.15 + 0.7 * rawak(x, y, 10 + i));
    const ty = py + s * (0.2 + 0.65 * rawak(x, y, 20 + i));
    g.beginPath();
    g.moveTo(tx - 3, ty);
    g.lineTo(tx - 1, ty - 5);
    g.moveTo(tx, ty);
    g.lineTo(tx + 1, ty - 6);
    g.moveTo(tx + 3, ty);
    g.lineTo(tx + 4, ty - 4);
    g.stroke();
  }
}

/** Ground, water and footbridges for every tile, plus a faint tile grid so steps can be counted. */
export function lukisLantaiGrid(k: Konteks, grid: Grid, o: Koordinat): void {
  const { g, s, p } = k;
  // Raised bund around the board.
  g.fillStyle = teduh(p.tanah, 0.28);
  g.fillRect(o.x - 6, o.y - 6, grid.lebar * s + 12, grid.tinggi * s + 12);
  grid.baris.forEach((baris, y) => {
    for (let x = 0; x < baris.length; x++) {
      const px = o.x + x * s;
      const py = o.y + y * s;
      const a = baris[x]!;
      if (AIR.has(a)) {
        lukisAir(k, x, y, px, py);
        tepiAir(k, grid, x, y, px, py);
        if (a === '=') lukisTiti(k, grid, x, y, px, py);
      } else lukisTanah(k, x, y, px, py);
    }
  });
  g.strokeStyle = alfa(k.cfg.seni.isyarat.garis, 0.09);
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 1; x < grid.lebar; x++) {
    g.moveTo(o.x + x * s + 0.5, o.y);
    g.lineTo(o.x + x * s + 0.5, o.y + grid.tinggi * s);
  }
  for (let y = 1; y < grid.tinggi; y++) {
    g.moveTo(o.x, o.y + y * s + 0.5);
    g.lineTo(o.x + grid.lebar * s, o.y + y * s + 0.5);
  }
  g.stroke();
}

/** Time-of-day light over the finished scene: a sky-coloured rim, and a dusk wash that deepens after the lamps come on. */
export function lukisCahaya(k: Konteks, lebar: number, tinggi: number): void {
  const { g, p, masa, cfg } = k;
  lapisanTetap(g, 'cahaya', `${p.langit}|${masa}|${lebar}x${tinggi}`, (c) => {
    const r = c.createRadialGradient(lebar / 2, tinggi * 0.45, tinggi * 0.35, lebar / 2, tinggi / 2, lebar * 0.62);
    r.addColorStop(0, alfa(p.langit, 0));
    r.addColorStop(1, alfa(p.langit, 0.16 + masa * 0.16));
    c.fillStyle = r;
    c.fillRect(0, 0, lebar, tinggi);
  });
  if (masa > 0.5) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = campur('#ffffff', cfg.seni.isyarat.malam, (masa - 0.5) * 0.55);
    g.fillRect(0, 0, lebar, tinggi);
    g.restore();
  }
}
