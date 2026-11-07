import type { ConfigGame } from '../../config';
import { ayun, bulat, buatKonteks, type Konteks } from './konteks';
import { lukisAyam, lukisKelapa, lukisPagar, lukisSemak } from './objek';
import { lukisRumah } from './rumah';
import { lukisCahaya, lukisSawah } from './tanah';
import { alfa, campur, rawak, teduh } from './warna';

/**
 * Title scene (PRD §4.4): the house walking on the shoulders of `seni.pengusung_tajuk` bearers along a dirt track through
 * the paddy, at the dusk hour of `seni.masa_hari_tajuk`, with lanterns strung between two palms. Words live in the DOM.
 */

const LANGKAH_MS = 420;

function lorong(k: Konteks, lebar: number, y: number, tebal: number): void {
  const { g, p } = k;
  g.fillStyle = teduh(p.tanah, 0.02);
  g.beginPath();
  g.moveTo(0, y - tebal / 2);
  g.bezierCurveTo(lebar * 0.3, y - tebal * 0.62, lebar * 0.7, y - tebal * 0.38, lebar, y - tebal / 2);
  g.lineTo(lebar, y + tebal / 2);
  g.bezierCurveTo(lebar * 0.7, y + tebal * 0.62, lebar * 0.3, y + tebal * 0.4, 0, y + tebal / 2);
  g.closePath();
  g.fill();
  // Footprints and cart ruts so the track looks used.
  g.strokeStyle = alfa(teduh(p.tanah, 0.3), 0.35);
  g.lineWidth = 2;
  for (const dy of [-0.22, 0.22]) {
    g.beginPath();
    g.moveTo(0, y + dy * tebal);
    g.bezierCurveTo(lebar * 0.3, y + dy * tebal - 6, lebar * 0.7, y + dy * tebal + 6, lebar, y + dy * tebal);
    g.stroke();
  }
}

function lampion(k: Konteks, a: { x: number; y: number }, b: { x: number; y: number }, n: number): void {
  const { g, cfg, lampu } = k;
  const kendur = 46;
  g.strokeStyle = alfa(cfg.seni.isyarat.garis, 0.5);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + kendur * 2, b.x, b.y);
  g.stroke();
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * ((a.x + b.x) / 2) + t * t * b.x;
    const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * ((a.y + b.y) / 2 + kendur * 2) + t * t * b.y;
    const goyang = ayun(k, cfg.seni.goyang_ms * 1.7, i) * 2;
    const warna = i % 3 === 0 ? k.p.baju : campur(k.p.batu_alas, k.p.baju, (i % 3) * 0.3);
    if (lampu) {
      const r = g.createRadialGradient(x + goyang, y + 6, 1, x + goyang, y + 6, 26);
      r.addColorStop(0, alfa(cfg.seni.isyarat.lampu, 0.55));
      r.addColorStop(1, alfa(cfg.seni.isyarat.lampu, 0));
      g.fillStyle = r;
      g.fillRect(x - 30, y - 24, 60, 60);
    }
    g.fillStyle = lampu ? campur(warna, cfg.seni.isyarat.lampu, 0.35) : warna;
    g.beginPath();
    g.ellipse(x + goyang, y + 7, 6.5, 8.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = teduh(warna, 0.5);
    g.fillRect(x + goyang - 3, y - 2, 6, 2.5);
  }
}

export function lukisTajuk(g: CanvasRenderingContext2D, cfg: ConfigGame, t: number, gerak: boolean): void {
  const k = buatKonteks(g, cfg, cfg.seni.masa_hari_tajuk, t, gerak);
  const { lebar, tinggi } = cfg.kanvas;
  const s = k.s;
  lukisSawah(k, lebar, tinggi, { x: 0, y: 0 });
  const tengahY = tinggi * 0.56;
  lorong(k, lebar, tengahY, s * 3.4);
  // Low things along the track edges.
  for (let i = 0; i < 4; i++) lukisPagar(k, s * (0.4 + i), tengahY + s * 1.9, true);
  for (let i = 0; i < 3; i++) lukisPagar(k, lebar - s * (1.4 + i), tengahY - s * 2.6, true);
  lukisSemak(k, 3, 1, lebar - s * 2.2, tengahY + s * 1.6);
  lukisSemak(k, 7, 2, s * 4.6, tengahY - s * 2.5);
  lukisAyam(k, 2, 5, s * 5.6, tengahY + s * 1.7, false);
  lukisAyam(k, 9, 4, lebar - s * 4.1, tengahY - s * 2.2, false);
  // Palms at the back, then the house, then palms in front (paint order by row).
  const kelapaBelakang: [number, number][] = [[1.0, 0.2], [lebar / s - 2.0, 0.0], [5.4, -0.4], [lebar / s - 6.2, -0.2]];
  for (const [x, y] of kelapaBelakang) lukisKelapa(k, Math.round(x), Math.round(y) + 11, x * s, y * s + s * 0.6);
  const naik = gerak ? Math.abs(ayun(k, LANGKAH_MS * 2)) * 2 : 0;
  const langkah = gerak ? ((Math.floor(t / LANGKAH_MS) % 2) as 0 | 1) : null;
  lukisRumah(k, {
    cx: lebar / 2,
    cy: tengahY - naik,
    orientasi: 'mendatar',
    sz: s * 1.5,
    perKaki: Math.max(1, Math.round(cfg.seni.pengusung_tajuk / 4)),
    langkah,
  });
  const kelapaDepan: [number, number][] = [[0.2, 6.6], [lebar / s - 1.3, 6.9]];
  for (const [x, y] of kelapaDepan) lukisKelapa(k, Math.round(x) + 3, Math.round(y), x * s, y * s);
  // Lantern string across the top, between the two back palms.
  lampion(k, { x: s * 1.6, y: s * 0.5 }, { x: lebar - s * 1.5, y: s * 0.35 }, 13);
  // Dust kicked up at the leg ends while walking.
  if (gerak) {
    for (let i = 0; i < 10; i++) {
      const fasa = ((t / 900 + rawak(i, 1)) % 1 + 1) % 1;
      const sisi = i % 2 ? 1 : -1;
      g.fillStyle = alfa(teduh(k.p.tanah, -0.35), 0.4 * (1 - fasa));
      bulat(g, lebar / 2 + sisi * s * 3.3 + sisi * fasa * 18, tengahY + (rawak(i, 2) - 0.5) * s * 2.8, 2 + fasa * 4);
    }
  }
  lukisCahaya(k, lebar, tinggi);
}
