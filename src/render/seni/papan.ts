import type { ConfigGame } from '../../config';
import { lantaiDiAtas, petakDi, saizTapak, type Grid, type Koordinat, type Tapak } from '../../rules';
import type { Aliran } from '../../ui/aliran';
import { pratontonPusing } from '../../ui/aliran';
import { jagaKerbau, posisiKerbau, type Gerakan } from '../gerakan';
import { asalGrid } from '../kanvas';
import { buatKonteks, type Konteks } from './konteks';
import {
  lukisAyam,
  lukisBatuAlas,
  lukisKerbau,
  lukisKelapa,
  lukisPagar,
  lukisRumahJiran,
  lukisSemak,
  lukisTiang,
  lukisTimbunan,
  lukisWayar,
  puncakTiang,
} from './objek';
import { lukisRumah, titikTiang } from './rumah';
import { susunLukisan } from './susun';
import { lukisCahaya, lukisLantaiGrid, lukisSawah } from './tanah';
import { lukisDaun, lukisDebu, lukisLampionNaik, poseRumah } from './zarah';
import { alfa } from './warna';

/** Level board in the §4.4 art direction. The caller sets the DPR/letterbox transform; `t` is the animation clock. */

export interface Pandangan {
  /** True while a rotate button is hovered, focused or held: draw the rotation destination (PRD §4.2). */
  sorotPusing: boolean;
  /** Where the house is drawn this frame (tweens, wobble, win) and the particles (P6). */
  gerakan: Gerakan;
}

function pusatTapak(o: Koordinat, s: number, t: Tapak): Koordinat {
  const { lebar, tinggi } = saizTapak(t.orientasi);
  return { x: o.x + (t.x + lebar / 2) * s, y: o.y + (t.y + tinggi / 2) * s };
}

function garisTapak(k: Konteks, o: Koordinat, t: Tapak, warna: string, isi: number): void {
  const { g, s } = k;
  const { lebar, tinggi } = saizTapak(t.orientasi);
  const x = o.x + t.x * s + 3;
  const y = o.y + t.y * s + 3;
  g.save();
  if (isi > 0) {
    g.fillStyle = alfa(warna, isi);
    g.fillRect(x, y, lebar * s - 6, tinggi * s - 6);
  }
  g.strokeStyle = warna;
  g.lineWidth = 3;
  g.setLineDash([10, 7]);
  g.lineDashOffset = k.gerak ? -k.t / 60 : 0;
  g.strokeRect(x, y, lebar * s - 6, tinggi * s - 6);
  g.restore();
}

/** Goal: a faint dashed footprint and four gold foundation stones where the posts will stand. */
function lukisSasaran(k: Konteks, o: Koordinat, t: Tapak): void {
  garisTapak(k, o, t, k.p.batu_alas, 0.1);
  const c = pusatTapak(o, k.s, t);
  for (const p of titikTiang(k.s)) {
    const [dx, dy] = t.orientasi === 'mendatar' ? [p.x, p.y] : [-p.y, p.x];
    lukisBatuAlas(k, c.x + dx, c.y + dy, k.s * 0.13);
  }
}

function lukisRendah(k: Konteks, grid: Grid, o: Koordinat, tapak: Tapak): void {
  const { s } = k;
  const ayamDiBawah = new Set(lantaiDiAtas(grid, tapak, 'c').map((p) => `${p.x},${p.y}`));
  grid.baris.forEach((baris, y) => {
    for (let x = 0; x < baris.length; x++) {
      const px = o.x + x * s;
      const py = o.y + y * s;
      const a = baris[x];
      if (a === 'f') {
        const jiranMendatar = petakDi(grid, { x: x - 1, y }) === 'f' || petakDi(grid, { x: x + 1, y }) === 'f';
        const jiranMenegak = petakDi(grid, { x, y: y - 1 }) === 'f' || petakDi(grid, { x, y: y + 1 }) === 'f';
        lukisPagar(k, px, py, jiranMendatar || !jiranMenegak);
      } else if (a === 'b') lukisSemak(k, x, y, px, py);
      else if (a === 'c') lukisAyam(k, x, y, px, py, ayamDiBawah.has(`${x},${y}`));
    }
  });
}

function lukisBerdiri(k: Konteks, grid: Grid, o: Koordinat, tapak: Tapak, gerakan: Gerakan): void {
  const { s } = k;
  const tiang: Koordinat[] = [];
  for (const l of susunLukisan(grid, tapak)) {
    if (l.jenis === 'rumah') {
      const p = poseRumah(k, gerakan);
      lukisRumah(k, {
        cx: o.x + p.pusat.x * s,
        cy: o.y + p.pusat.y * s,
        orientasi: tapak.orientasi,
        sz: s,
        perKaki: 3,
        langkah: p.langkah,
        sudut: p.sudut,
        condong: p.condong,
        angkat: p.angkat,
        kumpul: p.kumpul,
      });
    } else if (l.jenis === 'jiran') lukisRumahJiran(k, o.x + l.x * s, o.y + l.y * s, l.lebar * s, l.tinggi * s);
    else {
      const px = o.x + l.x * s;
      const py = o.y + l.y * s;
      if (l.aksara === 'P') lukisKelapa(k, l.x, l.y, px, py);
      else if (l.aksara === 'T') {
        lukisTiang(k, px, py);
        tiang.push({ x: l.x, y: l.y });
      } else lukisTimbunan(k, l.x, l.y, px, py);
    }
  }
  // Wires between consecutive poles in the same row.
  for (let i = 1; i < tiang.length; i++) {
    const a = tiang[i - 1]!;
    const b = tiang[i]!;
    if (a.y === b.y) lukisWayar(k, puncakTiang(k, o.x + a.x * s, o.y + a.y * s), puncakTiang(k, o.x + b.x * s, o.y + b.y * s));
  }
}

export function lukisPapan(g: CanvasRenderingContext2D, cfg: ConfigGame, a: Aliran, pandangan: Pandangan, t: number, gerak: boolean): void {
  const { grid, tapak, level } = a.keadaan;
  const k = buatKonteks(g, cfg, level.masa_hari, t, gerak);
  const o = asalGrid(cfg, grid);
  const { lebar, tinggi } = cfg.kanvas;
  const isyarat = cfg.seni.isyarat;
  lukisSawah(k, lebar, tinggi, o);
  lukisLantaiGrid(k, grid, o);
  lukisSasaran(k, o, level.sasaran);
  lukisRendah(k, grid, o, tapak);
  const jaga = k.gerak ? jagaKerbau(pandangan.gerakan, a.keadaan.kerbau, k.t, cfg.juice.kerbau_jaga_ms) : [];
  posisiKerbau(pandangan.gerakan, a.keadaan.kerbau, k.t, k.gerak).forEach((b, i) => lukisKerbau(k, o.x + b.x * k.s, o.y + b.y * k.s, jaga[i] ?? null));
  lukisDebu(k, o, pandangan.gerakan);
  lukisBerdiri(k, grid, o, tapak, pandangan.gerakan);
  lukisCahaya(k, lebar, tinggi);
  lukisLampionNaik(k, o, pandangan.gerakan);
  lukisDaun(k, lebar, tinggi, pandangan.gerakan);
  if (pandangan.sorotPusing && a.skrin === 'main') {
    const p = pratontonPusing(a.keadaan);
    garisTapak(k, o, p.tapak, p.sah ? isyarat.pratonton : isyarat.salah, p.sah ? 0.12 : 0.25);
  }
  if (a.tolakan) {
    for (const s of a.tolakan.petakSalah) {
      g.fillStyle = alfa(isyarat.salah, 0.45);
      g.fillRect(o.x + s.x * k.s + 4, o.y + s.y * k.s + 4, k.s - 8, k.s - 8);
    }
    garisTapak(k, o, a.tolakan.tapak, isyarat.salah, 0);
  }
}
