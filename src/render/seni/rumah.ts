import type { Orientasi } from '../../rules';
import { bayang, bulat, ofsetBayang, segiBulat, type Konteks } from './konteks';
import { lukisOrang } from './orang';
import { alfa, teduh } from './warna';

/**
 * The lifted house (PRD §4.4). Drawn in a local frame where the house lies flat (4 × 2 tiles, centre at 0,0); a vertical
 * footprint is the same drawing turned 90°. Leg columns (the two outer columns) show the carrying poles and the bearers
 * between open floor beams; the floor-only 2 × 2 centre is covered by a two-slope roof at `lantai_alpha`.
 * One end has a small verandah with steps so the house has a front.
 */

export interface PilihanRumah {
  /** Centre of the footprint in canvas pixels. */
  cx: number;
  cy: number;
  orientasi: Orientasi;
  /** Tile size in pixels (the title screen draws a bigger house). */
  sz: number;
  /** Bearers per leg tile (PRD: 3 in levels, 5 on the title for 20 people). */
  perKaki: number;
  /** Step frame while the house moves; null while it stands. */
  langkah: 0 | 1 | null;
  /** Extra tilt in radians (rotation wobble, P6). */
  condong?: number;
  /** Drawing angle in radians, overriding `orientasi` while a turn is tweened (P6). */
  sudut?: number;
  /** Height factor 0..1: 1 = carried, 0 = set down (win animation, P6). Default 1. */
  angkat?: number;
  /** 0..1: bearers step out from under the set-down house and turn to face it (win, P6). */
  kumpul?: number;
  /** True once the house stands on its new plot (feast scene): on the ground, no poles, no bearers. */
  berdiri?: boolean;
}

/** Outer-corner post positions of the leg tiles in the local frame; also where the goal's gold stones sit. */
export function titikTiang(sz: number): { x: number; y: number }[] {
  const x = sz * 1.78;
  const y = sz * 0.78;
  return [
    { x: -x, y: -y },
    { x, y: -y },
    { x: -x, y },
    { x, y },
  ];
}

function bingkai(k: Konteks, o: PilihanRumah, angkat: number): void {
  const { g } = k;
  g.translate(o.cx, o.cy - angkat);
  g.rotate(sudutRumah(o) + (o.condong ?? 0));
}

function sudutRumah(o: PilihanRumah): number {
  return o.sudut ?? (o.orientasi === 'menegak' ? Math.PI / 2 : 0);
}

function pengusung(k: Konteks, o: PilihanRumah): void {
  const { g } = k;
  const kumpul = o.kumpul ?? 0;
  const keluar = kumpul * o.sz * k.cfg.juice.kumpul_jarak;
  const sz = o.sz;
  const n = o.perKaki * 2;
  // Bearers alternate sides of the pole, so people on one side stand 4·sz/n apart; size them to fit shoulder to shoulder.
  const saiz = Math.min(sz * 0.62, ((sz * 4) / n) * 1.1);
  for (const sisi of [-1, 1]) {
    const cx = sisi * sz * 1.5;
    // Bamboo pole across the short axis, sticking out past the footprint (people carry it on their shoulders).
    g.strokeStyle = teduh(k.p.pagar, 0.18);
    g.lineCap = 'round';
    g.lineWidth = sz * 0.07;
    g.beginPath();
    g.moveTo(cx, -sz * 1.22);
    g.lineTo(cx, sz * 1.22);
    g.stroke();
    for (let i = 0; i < n; i++) {
      const y = -sz + (sz * 2 * (i + 0.5)) / n;
      const kiri = i % 2 === 0;
      lukisOrang(
        k,
        {
          x: cx + (kiri ? -1 : 1) * saiz * 0.42 + sisi * keluar,
          y,
          // Gathered bearers turn to face the house they have just set down.
          hadap: kumpul > 0.5 ? (sisi > 0 ? Math.PI : 0) : kiri ? 0 : Math.PI,
          benih: sisi * 31 + i * 7,
        },
        saiz,
        o.langkah === null ? null : ((o.langkah + i) % 2) as 0 | 1,
      );
    }
  }
}

function rangkaLantai(k: Konteks, o: PilihanRumah): void {
  const { g, p } = k;
  const sz = o.sz;
  const kayu = p.kayu;
  // Open beams over the leg columns: outline and one joist each, so bearers show between them.
  g.strokeStyle = teduh(kayu, 0.2);
  g.lineWidth = sz * 0.08;
  g.strokeRect(-sz * 1.96, -sz * 0.96, sz * 3.92, sz * 1.92);
  g.lineWidth = sz * 0.05;
  g.beginPath();
  for (const sisi of [-1, 1]) {
    g.moveTo(sisi * sz * 1.5, -sz * 0.96);
    g.lineTo(sisi * sz * 1.5, sz * 0.96);
  }
  g.stroke();
  // Posts: round dots at the outer corners of the leg tiles.
  for (const t of titikTiang(sz)) {
    g.fillStyle = teduh(kayu, 0.45);
    bulat(g, t.x, t.y, sz * 0.09);
    g.fillStyle = teduh(kayu, 0.05);
    bulat(g, t.x - 1, t.y - 1, sz * 0.06);
  }
}

function serambi(k: Konteks, o: PilihanRumah): void {
  const { g, p, lampu, cfg } = k;
  const sz = o.sz;
  // Verandah on the right end: a solid plank landing on the inner half of the leg column, with a rail.
  g.fillStyle = teduh(p.kayu, -0.08);
  g.fillRect(sz * 1.2, -sz * 0.7, sz * 0.4, sz * 1.4);
  g.strokeStyle = teduh(p.kayu, 0.25);
  g.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    g.beginPath();
    g.moveTo(sz * 1.2, -sz * 0.7 + (i * sz * 1.4) / 5);
    g.lineTo(sz * 1.6, -sz * 0.7 + (i * sz * 1.4) / 5);
    g.stroke();
  }
  g.fillStyle = teduh(p.kayu, 0.4);
  g.fillRect(sz * 1.58, -sz * 0.7, sz * 0.05, sz * 1.4);
  if (lampu) {
    const r = g.createRadialGradient(sz * 1.4, 0, 1, sz * 1.4, 0, sz * 0.9);
    r.addColorStop(0, alfa(cfg.seni.isyarat.lampu, 0.85));
    r.addColorStop(1, alfa(cfg.seni.isyarat.lampu, 0));
    g.fillStyle = r;
    g.fillRect(sz * 0.5, -sz * 0.9, sz * 1.8, sz * 1.8);
    g.fillStyle = cfg.seni.isyarat.lampu;
    bulat(g, sz * 1.4, 0, sz * 0.06);
  }
}

/** Roof over the floor-only centre, drawn at `lantai_alpha` so fences and hens under the house stay visible (PRD §4.4). */
function atap(k: Konteks, o: PilihanRumah): void {
  const { g, p, cfg } = k;
  g.globalAlpha = cfg.lantai_alpha;
  const sz = o.sz;
  const w = sz * 2.5;
  const h = sz * 2.16;
  const x = -w / 2;
  const y = -h / 2;
  // Ridge along the long axis; the upper plane catches light, the lower one is in shade.
  g.fillStyle = teduh(p.atap, -0.24);
  g.beginPath();
  g.moveTo(x, y + h / 2);
  g.lineTo(x + sz * 0.22, y);
  g.lineTo(x + w - sz * 0.22, y);
  g.lineTo(x + w, y + h / 2);
  g.closePath();
  g.fill();
  g.fillStyle = teduh(p.atap, 0.2);
  g.beginPath();
  g.moveTo(x, y + h / 2);
  g.lineTo(x + sz * 0.22, y + h);
  g.lineTo(x + w - sz * 0.22, y + h);
  g.lineTo(x + w, y + h / 2);
  g.closePath();
  g.fill();
  // Thatch lines parallel to the ridge.
  g.strokeStyle = alfa(teduh(p.atap, 0.4), 0.45);
  g.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    for (const arah of [-1, 1]) {
      const ly = y + h / 2 + arah * (i * h) / 12;
      const masuk = sz * 0.22 * (i / 6);
      g.beginPath();
      g.moveTo(x + masuk + 2, ly);
      g.lineTo(x + w - masuk - 2, ly);
      g.stroke();
    }
  }
  g.fillStyle = teduh(p.atap, 0.42);
  segiBulat(g, x + 2, y + h / 2 - sz * 0.05, w - 4, sz * 0.1, 2);
  g.fill();
  // Crossed ridge ends (silang gunting), the Malay roof's signature, in dark wood past each end of the ridge.
  g.strokeStyle = teduh(p.kayu, 0.5);
  g.lineCap = 'round';
  g.lineWidth = sz * 0.05;
  for (const sisi of [-1, 1]) {
    const ex = sisi < 0 ? x + sz * 0.06 : x + w - sz * 0.06;
    const ey = y + h / 2;
    g.beginPath();
    g.moveTo(ex - sisi * sz * 0.1, ey - sz * 0.12);
    g.lineTo(ex + sisi * sz * 0.14, ey + sz * 0.14);
    g.moveTo(ex - sisi * sz * 0.1, ey + sz * 0.12);
    g.lineTo(ex + sisi * sz * 0.14, ey - sz * 0.14);
    g.stroke();
  }
  // Eave edge: a dark line along both long sides so the roof reads as overhanging.
  g.fillStyle = teduh(p.atap, 0.45);
  g.fillRect(x + sz * 0.22, y, w - sz * 0.44, 2);
  g.fillRect(x + sz * 0.22, y + h - 2, w - sz * 0.44, 2);
  g.globalAlpha = 1;
}

export function lukisRumah(k: Konteks, o: PilihanRumah): void {
  const { g, cfg } = k;
  const angkat = o.berdiri ? 0 : o.sz * cfg.seni.angkat_rumah * (o.angkat ?? 1);
  const b = ofsetBayang(k);
  // Ground shadow of the house, offset to the lower right; shorter once it stands on the ground.
  bayang(k, o.cx + b.x + angkat * 0.4, o.cy + b.y + angkat * 0.4, o.sz * 2 * 0.98, o.sz * 0.98, o.berdiri ? 0.2 : 0.28, sudutRumah(o));
  if (!o.berdiri) {
    g.save();
    bingkai(k, o, 0);
    pengusung(k, o);
    g.restore();
  }
  g.save();
  bingkai(k, o, angkat);
  rangkaLantai(k, o);
  serambi(k, o);
  atap(k, o);
  g.restore();
}
