import type { ConfigGame } from '../../config';
import { ayun, bayang, bulat, buatKonteks, segiBulat, type Konteks } from './konteks';
import { lampion } from './lampion';
import { lukisAyam, lukisBatuAlas, lukisKelapa, lukisPagar, lukisSemak } from './objek';
import { lukisOrang } from './orang';
import { lukisRumah, titikTiang } from './rumah';
import { lukisCahaya, lukisSawah } from './tanah';
import { alfa, campur, rawak, teduh } from './warna';

/**
 * Feast scene (PRD §4.4 "kad penamat: kenduri"): the house stands on its gold stones at the new plot at the dusk hour
 * `seni.masa_hari_kenduri`; two pandan mats are rolled out in the yard with plates and dishes, the bearers sit along
 * them, lanterns glow on two strings and fireflies drift. Words live in the DOM card over the scene.
 */

const RUMAH_SZ = 1.3;

function halaman(k: Konteks, cx: number, cy: number, rx: number, ry: number): void {
  const { g, p } = k;
  g.fillStyle = teduh(p.tanah, 0.04);
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  // Swept earth: faint arcs from the broom.
  g.strokeStyle = alfa(teduh(p.tanah, 0.25), 0.25);
  g.lineWidth = 1;
  for (let i = 1; i < 7; i++) {
    g.beginPath();
    g.ellipse(cx, cy, rx * (i / 7), ry * (i / 7), 0, Math.PI * 0.1, Math.PI * 0.9);
    g.stroke();
  }
}

function tikar(k: Konteks, x: number, y: number, w: number, h: number, benih: number): void {
  const { g, p } = k;
  const asas = campur(p.pagar, p.daun, 0.3);
  bayang(k, x + w / 2 + 3, y + h / 2 + 4, w / 2, h / 2, 0.22);
  g.fillStyle = asas;
  segiBulat(g, x, y, w, h, 4);
  g.fill();
  // Woven pandan: alternating bands two ways, slightly different per mat.
  g.fillStyle = alfa(teduh(asas, 0.3), 0.35);
  const jalur = h / 6;
  for (let i = 0; i < 6; i += 2) g.fillRect(x, y + i * jalur, w, jalur);
  g.fillStyle = alfa(campur(asas, p.baju, 0.5), 0.3 + rawak(benih, 1) * 0.2);
  for (let i = 1; i < w / jalur; i += 2) g.fillRect(x + i * jalur, y, jalur, h);
  g.strokeStyle = teduh(asas, 0.45);
  g.lineWidth = 2;
  segiBulat(g, x, y, w, h, 4);
  g.stroke();
}

function pinggan(k: Konteks, x: number, y: number, r: number, benih: number): void {
  const { g, p, cfg } = k;
  const krim = cfg.seni.isyarat.ayam;
  bayang(k, x + 1, y + 2, r, r * 0.8, 0.25);
  g.fillStyle = teduh(krim, 0.12);
  bulat(g, x, y, r);
  g.fillStyle = krim;
  bulat(g, x, y - 1, r * 0.88);
  // Rice, a curry and a few greens.
  g.fillStyle = teduh(krim, -0.4);
  bulat(g, x - r * 0.2, y, r * 0.42);
  g.fillStyle = campur(p.baju, p.batu_alas, rawak(benih, 2) * 0.7);
  bulat(g, x + r * 0.35, y - r * 0.15, r * 0.3);
  g.fillStyle = p.daun;
  bulat(g, x + r * 0.2, y + r * 0.4, r * 0.18);
}

function hidangan(k: Konteks, x: number, y: number, r: number): void {
  const { g, p, cfg } = k;
  bayang(k, x + 2, y + 3, r * 1.05, r * 0.8, 0.3);
  g.fillStyle = teduh(p.kayu, 0.35);
  bulat(g, x, y, r);
  g.fillStyle = teduh(p.kayu, 0.1);
  bulat(g, x, y - 1, r * 0.9);
  g.fillStyle = teduh(cfg.seni.isyarat.ayam, -0.3);
  bulat(g, x, y - 1, r * 0.62);
  g.fillStyle = alfa(p.batu_alas, 0.8);
  for (let i = 0; i < 5; i++) bulat(g, x + Math.cos(i * 1.26) * r * 0.3, y - 1 + Math.sin(i * 1.26) * r * 0.3, r * 0.1);
}

/** One mat with its plates and dishes and the people sitting along both long sides, facing the food. */
function hamparan(k: Konteks, cx: number, cy: number, orang: number, benih: number): void {
  const { s } = k;
  const w = s * 5.2;
  const h = s * 1.15;
  tikar(k, cx - w / 2, cy - h / 2, w, h, benih);
  const seorang = Math.ceil(orang / 2);
  const jarak = w / seorang;
  for (let i = 0; i < seorang; i++) {
    const x = cx - w / 2 + jarak * (i + 0.5);
    pinggan(k, x, cy - h * 0.26, s * 0.14, benih + i);
    pinggan(k, x + jarak * 0.4, cy + h * 0.28, s * 0.14, benih + i + 50);
  }
  hidangan(k, cx - w * 0.18, cy, s * 0.2);
  hidangan(k, cx + w * 0.2, cy + 2, s * 0.17);
  const saiz = s * 0.56;
  for (let i = 0; i < orang; i++) {
    const atas = i < seorang;
    const x = cx - w / 2 + jarak * ((atas ? i : i - seorang) + 0.5) + (atas ? 0 : jarak * 0.4);
    const y = atas ? cy - h / 2 - saiz * 0.34 : cy + h / 2 + saiz * 0.34;
    lukisOrang(k, { x, y, hadap: atas ? Math.PI / 2 : -Math.PI / 2, benih: benih * 13 + i * 7 }, saiz, null);
  }
}

function kelipKelip(k: Konteks, lebar: number, tinggi: number): void {
  const { g, cfg } = k;
  for (let i = 0; i < 16; i++) {
    const x = lebar * (0.08 + rawak(i, 3) * 0.84) + ayun(k, 5200 + i * 310, i) * 18;
    const y = tinggi * (0.2 + rawak(i, 4) * 0.7) + ayun(k, 3900 + i * 170, i * 2) * 12;
    const nyala = 0.35 + 0.65 * Math.abs(ayun(k, 1400 + i * 90, i * 3));
    g.fillStyle = alfa(cfg.seni.isyarat.lampu, 0.25 * nyala);
    bulat(g, x, y, 4);
    g.fillStyle = alfa(cfg.seni.isyarat.lampu, 0.9 * nyala);
    bulat(g, x, y, 1.6);
  }
}

export function lukisKenduri(g: CanvasRenderingContext2D, cfg: ConfigGame, t: number, gerak: boolean): void {
  const k = buatKonteks(g, cfg, cfg.seni.masa_hari_kenduri, t, gerak);
  const { lebar, tinggi } = cfg.kanvas;
  const s = k.s;
  lukisSawah(k, lebar, tinggi, { x: 0, y: 0 });
  halaman(k, lebar / 2, tinggi * 0.58, lebar * 0.44, tinggi * 0.4);
  for (let i = 0; i < 3; i++) lukisPagar(k, s * (0.3 + i), tinggi * 0.9, true);
  for (let i = 0; i < 3; i++) lukisPagar(k, lebar - s * (1.3 + i), tinggi * 0.9, true);
  lukisSemak(k, 2, 7, s * 1.1, tinggi * 0.72);
  lukisSemak(k, 11, 6, lebar - s * 1.5, tinggi * 0.5);
  lukisAyam(k, 4, 8, s * 2.2, tinggi * 0.86, false);
  const kelapaBelakang: [number, number][] = [[0.9, 0.1], [lebar / s - 1.9, -0.1], [4.2, -0.5], [lebar / s - 5.0, -0.4]];
  for (const [x, y] of kelapaBelakang) lukisKelapa(k, Math.round(x), Math.round(y) + 21, x * s, y * s + s * 0.6);
  // The house, at rest on its gold stones, with its verandah lamp lit.
  const rumahY = tinggi * 0.3;
  const sz = s * RUMAH_SZ;
  for (const p of titikTiang(sz)) lukisBatuAlas(k, lebar / 2 + p.x, rumahY + p.y + sz * 0.12, sz * 0.13);
  lukisRumah(k, { cx: lebar / 2, cy: rumahY, orientasi: 'mendatar', sz, perKaki: 0, langkah: null, berdiri: true });
  // Two mats in the yard, the bearers sitting along them.
  const orang = cfg.seni.pengusung_tajuk;
  hamparan(k, lebar * 0.31, tinggi * 0.72, Math.ceil(orang / 2), 1);
  hamparan(k, lebar * 0.69, tinggi * 0.72, Math.floor(orang / 2), 2);
  const kelapaDepan: [number, number][] = [[0.1, 7.2], [lebar / s - 1.2, 7.4]];
  for (const [x, y] of kelapaDepan) lukisKelapa(k, Math.round(x) + 5, Math.round(y), x * s, y * s);
  lampion(k, { x: s * 1.5, y: s * 0.4 }, { x: lebar - s * 1.4, y: s * 0.3 }, 13);
  lampion(k, { x: s * 0.6, y: tinggi * 0.5 }, { x: lebar - s * 0.5, y: tinggi * 0.48 }, 11, 26);
  if (gerak) kelipKelip(k, lebar, tinggi);
  lukisCahaya(k, lebar, tinggi);
}
