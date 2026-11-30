import type { Jaga } from '../gerakan';
import { ayun, bayang, bulat, ofsetBayang, segiBulat, type Konteks } from './konteks';
import { alfa, campur, rawak, teduh } from './warna';

/**
 * Objects (PRD §4.4). Tall objects (`P`, `T`, `H`, `#`) stand up `seni.tinggi_objek` of a tile over the tile above and drop a
 * soft shadow to the lower right; low objects (`f`, `b`, `c`) lie flat with a thin shadow. (px, py) is the tile's top left.
 */

export function lukisKelapa(k: Konteks, x: number, y: number, px: number, py: number): void {
  const { g, s, p, cfg } = k;
  const naik = s * cfg.seni.tinggi_objek;
  const condong = (rawak(x, y, 5) - 0.5) * s * 0.4;
  const pangkal = { x: px + s / 2, y: py + s * 0.78 };
  const mahkota = { x: pangkal.x + condong, y: pangkal.y - s * 0.5 - naik };
  const b = ofsetBayang(k);
  bayang(k, mahkota.x + b.x * 2.2, pangkal.y + b.y * 1.4, s * 0.42, s * 0.24, 0.26);
  bayang(k, pangkal.x + 2, pangkal.y + 2, s * 0.12, s * 0.06, 0.4);
  // Trunk with ring marks.
  g.strokeStyle = teduh(p.kayu, 0.35);
  g.lineCap = 'round';
  g.lineWidth = s * 0.11;
  g.beginPath();
  g.moveTo(pangkal.x, pangkal.y);
  g.quadraticCurveTo(pangkal.x + condong * 0.2, (pangkal.y + mahkota.y) / 2, mahkota.x, mahkota.y);
  g.stroke();
  g.strokeStyle = teduh(p.kayu, 0.55);
  g.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    const cx = pangkal.x + (mahkota.x - pangkal.x) * t * t;
    const cy = pangkal.y + (mahkota.y - pangkal.y) * t;
    g.beginPath();
    g.moveTo(cx - s * 0.05, cy);
    g.lineTo(cx + s * 0.05, cy);
    g.stroke();
  }
  // Six fronds from the crown, swaying a little.
  const goyang = ayun(k, cfg.seni.goyang_ms * 2.2, x + y) * 0.06;
  for (let i = 0; i < 6; i++) {
    const sudut = (i / 6) * Math.PI * 2 + rawak(x, y, 9) + goyang;
    const panjang = s * (0.52 + 0.1 * rawak(x, y, 30 + i));
    const hx = mahkota.x + Math.cos(sudut) * panjang;
    const hy = mahkota.y + Math.sin(sudut) * panjang * 0.85;
    const nx = -Math.sin(sudut) * s * 0.11;
    const ny = Math.cos(sudut) * s * 0.11;
    const mx = (mahkota.x + hx) / 2;
    const my = (mahkota.y + hy) / 2 + s * 0.05;
    g.fillStyle = teduh(p.daun, i % 2 ? 0 : -0.12);
    g.beginPath();
    g.moveTo(mahkota.x, mahkota.y);
    g.quadraticCurveTo(mx + nx, my + ny, hx, hy);
    g.quadraticCurveTo(mx - nx, my - ny, mahkota.x, mahkota.y);
    g.fill();
    g.strokeStyle = teduh(p.daun, -0.3);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(mahkota.x, mahkota.y);
    g.quadraticCurveTo(mx, my, hx, hy);
    g.stroke();
  }
  g.fillStyle = teduh(p.kayu, 0.25);
  for (const [dx, dy] of [[-4, 2], [3, 3], [0, -3]] as const) bulat(g, mahkota.x + dx, mahkota.y + dy, s * 0.06);
}

/** Top of an electric pole (for wires between poles in a row). */
export function puncakTiang(k: Konteks, px: number, py: number): { x: number; y: number } {
  return { x: px + k.s / 2, y: py + k.s * 0.75 - k.s * (0.15 + k.cfg.seni.tinggi_objek) };
}

export function lukisTiang(k: Konteks, px: number, py: number): void {
  const { g, s, p } = k;
  const pangkal = { x: px + s / 2, y: py + s * 0.75 };
  const atas = puncakTiang(k, px, py);
  const b = ofsetBayang(k);
  // Long thin shadow: the pole's height laid on the ground.
  g.strokeStyle = alfa(k.cfg.seni.isyarat.bayang, 0.3);
  g.lineCap = 'round';
  g.lineWidth = s * 0.08;
  g.beginPath();
  g.moveTo(pangkal.x, pangkal.y);
  g.lineTo(pangkal.x + b.x * 4.5, pangkal.y + b.y * 3);
  g.stroke();
  g.strokeStyle = teduh(p.atap, -0.25);
  g.lineWidth = s * 0.09;
  g.beginPath();
  g.moveTo(pangkal.x, pangkal.y);
  g.lineTo(atas.x, atas.y);
  g.stroke();
  g.fillStyle = teduh(p.atap, 0.1);
  g.fillRect(atas.x - s * 0.24, atas.y + s * 0.04, s * 0.48, s * 0.06);
  g.fillStyle = teduh(p.pagar, -0.3);
  for (const dx of [-0.2, 0, 0.2]) bulat(g, atas.x + dx * s, atas.y + s * 0.04, 2.2);
}

/** Electric wire between two pole tops, sagging. */
export function lukisWayar(k: Konteks, a: { x: number; y: number }, b: { x: number; y: number }): void {
  const { g, s } = k;
  g.strokeStyle = alfa(k.cfg.seni.isyarat.garis, 0.45);
  g.lineWidth = 1;
  for (const dy of [0, s * 0.04]) {
    g.beginPath();
    g.moveTo(a.x - s * 0.2, a.y + dy);
    g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + s * 0.35, b.x - s * 0.2, b.y + dy);
    g.stroke();
  }
}

/** Hip-gable roof seen from above (a small cousin of the main house's): two planes along a ridge, thatch lines, ridge cap,
 *  crossed ridge ends (silang gunting) and dark eaves. Drawn centred on (cx, cy); `panjang` runs along the ridge. */
function atapJiran(k: Konteks, cx: number, cy: number, panjang: number, lebar: number, mendatar: boolean): void {
  const { g, s, p } = k;
  const atap = campur(p.atap, p.kayu, 0.15);
  g.save();
  g.translate(cx, cy);
  if (!mendatar) g.rotate(Math.PI / 2);
  const x = -panjang / 2;
  const y = -lebar / 2;
  const masuk = Math.min(lebar * 0.3, s * 0.22);
  // Far plane in shade, near plane lit (same light as the main house roof).
  for (const [arah, tona] of [[-1, -0.22], [1, 0.18]] as const) {
    g.fillStyle = teduh(atap, tona);
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + masuk, arah * (lebar / 2));
    g.lineTo(x + panjang - masuk, arah * (lebar / 2));
    g.lineTo(x + panjang, 0);
    g.closePath();
    g.fill();
  }
  // Thatch lines parallel to the ridge.
  g.strokeStyle = alfa(teduh(atap, 0.4), 0.45);
  g.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    for (const arah of [-1, 1]) {
      const ly = arah * (i * lebar) / 8;
      const m = masuk * (i / 4);
      g.beginPath();
      g.moveTo(x + m + 1, ly);
      g.lineTo(x + panjang - m - 1, ly);
      g.stroke();
    }
  }
  // Ridge cap and crossed ridge ends.
  g.fillStyle = teduh(atap, 0.42);
  g.fillRect(x + 1, -Math.max(1, s * 0.03), panjang - 2, Math.max(2, s * 0.06));
  g.strokeStyle = teduh(p.kayu, 0.5);
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.5, s * 0.035);
  for (const sisi of [-1, 1]) {
    const ex = sisi < 0 ? x + s * 0.04 : x + panjang - s * 0.04;
    g.beginPath();
    g.moveTo(ex - sisi * s * 0.07, -s * 0.09);
    g.lineTo(ex + sisi * s * 0.1, s * 0.1);
    g.moveTo(ex - sisi * s * 0.07, s * 0.09);
    g.lineTo(ex + sisi * s * 0.1, -s * 0.1);
    g.stroke();
  }
  // Eave edge along both long sides.
  g.fillStyle = teduh(atap, 0.45);
  g.fillRect(x + masuk, y, panjang - masuk * 2, 1.5);
  g.fillRect(x + masuk, y + lebar - 1.5, panjang - masuk * 2, 1.5);
  g.restore();
}

/** Neighbour's house: a smaller stilt house without bearers, covering a block of `H` tiles. Same family as the main house
 *  (PRD §4.4): posts on the ground, a wooden body lifted by the object height, a hip-gable roof with silang gunting. */
export function lukisRumahJiran(k: Konteks, px: number, py: number, w: number, h: number): void {
  const { g, s, p, lampu, cfg } = k;
  const naik = s * cfg.seni.tinggi_objek;
  const b = ofsetBayang(k);
  g.fillStyle = alfa(cfg.seni.isyarat.bayang, 0.3);
  g.fillRect(px + 6 + b.x, py + 6 + b.y, w - 8, h - 8);
  // Posts on the ground, then the body lifted by the object height.
  g.fillStyle = teduh(p.kayu, 0.45);
  for (const [fx, fy] of [[0.15, 0.85], [0.85, 0.85], [0.15, 0.45], [0.85, 0.45]] as const) {
    g.fillRect(px + w * fx - 2, py + h * fy - naik * 0.5, 4, naik * 0.5);
  }
  const atas = py - naik * 0.6;
  const mendatar = w >= h;
  // Wooden body with a front wall band under the eave: window (lit at dusk) and a door.
  g.fillStyle = teduh(p.kayu, 0.12);
  segiBulat(g, px + 5, atas + 5, w - 10, h - 6, 3);
  g.fill();
  const tinggiAtap = h - 10;
  const dinding = atas + tinggiAtap + 3;
  const tinggiDinding = Math.max(3, h - tinggiAtap - 10);
  g.fillStyle = teduh(p.kayu, 0.3);
  g.fillRect(px + w * 0.3, dinding, s * 0.14, tinggiDinding);
  g.fillStyle = lampu ? cfg.seni.isyarat.lampu : teduh(p.kayu, 0.55);
  g.fillRect(px + w / 2 - s * 0.12, dinding, s * 0.24, tinggiDinding);
  // Roof: ridge along the block's long axis, overhanging the body on every side.
  const rw = w - 2;
  const rh = tinggiAtap + 2;
  atapJiran(k, px + w / 2, atas + 1 + rh / 2, mendatar ? rw : rh, mendatar ? rh : rw, mendatar);
}

/** Generic tall obstacle `#`: a stack of logs. */
export function lukisTimbunan(k: Konteks, x: number, y: number, px: number, py: number): void {
  const { g, s, p, cfg } = k;
  const naik = s * cfg.seni.tinggi_objek * 0.6;
  const b = ofsetBayang(k);
  bayang(k, px + s / 2 + b.x, py + s * 0.62 + b.y, s * 0.46, s * 0.26, 0.3);
  for (let lapis = 0; lapis < 3; lapis++) {
    const ly = py + s * 0.7 - lapis * (naik / 2);
    const n = 3 - lapis;
    for (let i = 0; i < n; i++) {
      const lx = px + s / 2 + (i - (n - 1) / 2) * s * 0.26;
      g.fillStyle = teduh(p.kayu, 0.2 + rawak(x + i, y + lapis) * 0.15);
      bulat(g, lx, ly, s * 0.13);
      g.strokeStyle = teduh(p.kayu, -0.15);
      g.lineWidth = 1;
      g.beginPath();
      g.arc(lx, ly, s * 0.06, 0, Math.PI * 2);
      g.stroke();
    }
  }
}

/** Low bamboo fence; rails follow neighbouring fence tiles. */
export function lukisPagar(k: Konteks, px: number, py: number, mendatar: boolean): void {
  const { g, s, p } = k;
  g.save();
  g.translate(px + s / 2, py + s / 2);
  if (!mendatar) g.rotate(Math.PI / 2);
  g.fillStyle = alfa(k.cfg.seni.isyarat.bayang, 0.22);
  g.fillRect(-s / 2, -s * 0.06 + 4, s, s * 0.22);
  g.fillStyle = teduh(p.pagar, 0.12);
  g.fillRect(-s / 2, -s * 0.14, s, s * 0.06);
  g.fillRect(-s / 2, s * 0.06, s, s * 0.06);
  for (let i = 0; i < 5; i++) {
    const sx = -s / 2 + s * 0.1 + i * s * 0.2;
    g.fillStyle = p.pagar;
    segiBulat(g, sx - s * 0.04, -s * 0.22, s * 0.08, s * 0.4, 3);
    g.fill();
    g.fillStyle = teduh(p.pagar, 0.28);
    g.fillRect(sx - s * 0.04, -s * 0.04, s * 0.08, 1.5);
  }
  g.restore();
}

export function lukisSemak(k: Konteks, x: number, y: number, px: number, py: number): void {
  const { g, s, p } = k;
  bayang(k, px + s * 0.56, py + s * 0.6, s * 0.36, s * 0.22, 0.22);
  const titik: [number, number, number][] = [[0.36, 0.5, 0.2], [0.62, 0.46, 0.21], [0.5, 0.34, 0.18], [0.48, 0.6, 0.17]];
  titik.forEach(([fx, fy, r], i) => {
    g.fillStyle = teduh(p.daun, -0.1 - rawak(x, y, i) * 0.12);
    bulat(g, px + s * fx, py + s * fy, s * r);
  });
  g.fillStyle = alfa(teduh(p.daun, -0.45), 0.6);
  for (let i = 0; i < 4; i++) bulat(g, px + s * (0.3 + 0.4 * rawak(x, y, 40 + i)), py + s * (0.3 + 0.3 * rawak(x, y, 50 + i)), 1.6);
}

/** Hen; `kibar` (the floor is passing over her) spreads the wings and lifts her a little (PRD §4.2). */
export function lukisAyam(k: Konteks, x: number, y: number, px: number, py: number, kibar: boolean): void {
  const { g, s, cfg } = k;
  const w = cfg.seni.isyarat;
  const arah = rawak(x, y, 12) > 0.5 ? 1 : -1;
  const lompat = kibar ? s * 0.06 * (1 + ayun(k, 260)) : 0;
  const cx = px + s / 2;
  const cy = py + s * 0.55 - lompat;
  bayang(k, px + s / 2 + 2, py + s * 0.62, s * 0.2, s * 0.1, 0.3);
  if (kibar) {
    g.fillStyle = teduh(w.ayam, 0.15);
    for (const sisi of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx, cy + sisi * s * 0.12, s * 0.16, s * 0.07, sisi * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = teduh(w.ayam, 0.35);
  g.beginPath();
  g.ellipse(cx - arah * s * 0.15, cy - s * 0.02, s * 0.08, s * 0.05, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = w.ayam;
  g.beginPath();
  g.ellipse(cx, cy, s * 0.15, s * 0.11, 0, 0, Math.PI * 2);
  g.fill();
  bulat(g, cx + arah * s * 0.12, cy - s * 0.06, s * 0.07);
  g.fillStyle = w.jengger;
  bulat(g, cx + arah * s * 0.13, cy - s * 0.12, s * 0.035);
  g.fillStyle = campur(w.jengger, w.ayam, 0.4);
  g.beginPath();
  g.moveTo(cx + arah * s * 0.18, cy - s * 0.07);
  g.lineTo(cx + arah * s * 0.25, cy - s * 0.05);
  g.lineTo(cx + arah * s * 0.18, cy - s * 0.03);
  g.fill();
}

/** Gold foundation stone where a house post will stand on the goal. */
export function lukisBatuAlas(k: Konteks, x: number, y: number, r: number): void {
  const { g, p } = k;
  bayang(k, x + 2, y + 3, r * 1.05, r * 0.7, 0.35);
  g.fillStyle = teduh(p.batu_alas, 0.25);
  bulat(g, x, y + 2, r);
  g.fillStyle = p.batu_alas;
  bulat(g, x, y, r);
  g.fillStyle = alfa(teduh(p.batu_alas, -0.5), 0.8);
  bulat(g, x - r * 0.3, y - r * 0.3, r * 0.3);
}

/**
 * Sleeping water buffalo (v1.1.0), seen from above: lying down, head to the left with horns swept back, breathing slowly,
 * two small "z"s drifting up. Colours are `seni.isyarat.kerbau` / `tanduk`; (px, py) is the tile's top left, which may be
 * between tiles while a push slides it.
 */
/**
 * A sleeping water buffalo, top down, head to the left (v1.1.0). `jaga` = woken by a push (v1.2.0): it opens its eyes,
 * flicks its ears and snorts a puff of breath, then dozes off again.
 */
export function lukisKerbau(k: Konteks, px: number, py: number, jaga: Jaga | null = null): void {
  const { g, s, cfg } = k;
  const w = cfg.seni.isyarat;
  const bangun = jaga ? jaga.faktor : 0;
  const kibas = jaga && k.gerak ? Math.sin(jaga.lalu / 55) * 0.45 * Math.max(0, 1 - jaga.lalu / 600) : 0;
  const nafas = 1 + 0.025 * ayun(k, 2600);
  const cx = px + s * 0.56;
  const cy = py + s * 0.55;
  bayang(k, cx + 2, cy + s * 0.08, s * 0.42, s * 0.26, 0.36);
  // Legs folded under the body, a thin tail with a tuft.
  g.fillStyle = teduh(w.kerbau, 0.35);
  for (const [fx, fy] of [[-0.2, 0.21], [0.17, 0.22], [-0.15, -0.2], [0.2, -0.19]] as const) {
    g.beginPath();
    g.ellipse(cx + s * fx, cy + s * fy, s * 0.08, s * 0.05, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = teduh(w.kerbau, 0.25);
  g.lineWidth = Math.max(1, s * 0.03);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + s * 0.33, cy);
  g.quadraticCurveTo(cx + s * 0.45, cy + s * 0.05, cx + s * 0.42, cy + s * 0.18);
  g.stroke();
  g.fillStyle = teduh(w.kerbau, 0.3);
  bulat(g, cx + s * 0.42, cy + s * 0.19, s * 0.03);
  // Body with a light rim along the back, so the dark hide reads on dusk grass.
  g.fillStyle = teduh(w.kerbau, -0.35);
  g.beginPath();
  g.ellipse(cx, cy - s * 0.012, s * 0.355 * nafas, s * 0.245 * nafas, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = w.kerbau;
  g.beginPath();
  g.ellipse(cx, cy, s * 0.345 * nafas, s * 0.235 * nafas, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = alfa(teduh(w.kerbau, -0.3), 0.7);
  g.beginPath();
  g.ellipse(cx + s * 0.03, cy - s * 0.08, s * 0.22, s * 0.055, 0, 0, Math.PI * 2);
  g.fill();
  // Head to the left: skull, pale muzzle, ears out to the sides, closed eyes.
  const hx = cx - s * 0.34;
  const hy = cy - s * 0.01;
  g.fillStyle = teduh(w.kerbau, 0.15);
  for (const sisi of [-1, 1]) {
    g.beginPath();
    g.ellipse(hx + s * 0.07, hy + sisi * s * 0.13, s * 0.06, s * 0.03, sisi * (0.5 + kibas), 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = teduh(w.kerbau, 0.08);
  g.beginPath();
  g.ellipse(hx, hy, s * 0.13, s * 0.11, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = teduh(w.kerbau, -0.38);
  g.beginPath();
  g.ellipse(hx - s * 0.1, hy, s * 0.06, s * 0.075, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = teduh(w.kerbau, 0.5);
  bulat(g, hx - s * 0.125, hy - s * 0.025, s * 0.012);
  bulat(g, hx - s * 0.125, hy + s * 0.025, s * 0.012);
  if (bangun > 0.35) {
    // Awake: round dark eyes with a glint.
    for (const sisi of [-1, 1]) {
      g.fillStyle = teduh(w.kerbau, 0.7);
      bulat(g, hx - s * 0.01, hy + sisi * s * 0.05, s * 0.027);
      g.fillStyle = alfa(w.pratonton, 0.9);
      bulat(g, hx - s * 0.019, hy + sisi * s * 0.05 - s * 0.009, s * 0.009);
    }
  } else {
    g.strokeStyle = alfa(teduh(w.kerbau, 0.65), 0.9);
    g.lineWidth = Math.max(1, s * 0.018);
    for (const sisi of [-1, 1]) {
      g.beginPath();
      g.arc(hx - s * 0.01, hy + sisi * s * 0.05, s * 0.025, 0.25, Math.PI - 0.25);
      g.stroke();
    }
  }
  // The buffalo's mark: wide crescent horns, sweeping out from the crown and back over the shoulders, darker tips.
  g.lineCap = 'round';
  for (const sisi of [-1, 1]) {
    const mx = hx + s * 0.06;
    const my = hy + sisi * s * 0.05;
    const tx = hx + s * 0.22;
    const ty = hy + sisi * s * 0.27;
    g.strokeStyle = w.tanduk;
    g.lineWidth = Math.max(2, s * 0.075);
    g.beginPath();
    g.moveTo(mx, my);
    g.quadraticCurveTo(hx - s * 0.02, hy + sisi * s * 0.3, tx, ty);
    g.stroke();
    g.strokeStyle = teduh(w.tanduk, 0.35);
    g.lineWidth = Math.max(1.5, s * 0.05);
    g.beginPath();
    g.moveTo(hx + s * 0.13, hy + sisi * s * 0.28);
    g.lineTo(tx, ty);
    g.stroke();
  }
  if (jaga && k.gerak) {
    // A snort of breath from the muzzle just after the push.
    if (jaga.lalu < 560) {
      const u = jaga.lalu / 560;
      g.fillStyle = alfa(w.pratonton, 0.75 * (1 - u));
      for (const sisi of [-1, 1]) bulat(g, hx - s * (0.18 + 0.22 * u), hy + sisi * s * (0.035 + 0.07 * u), s * (0.035 + 0.06 * u));
    }
    // A "!" pops up over the head, so the wake reads even on a small board (v1.2.1: 1.6 times the v1.2.0 size).
    if (jaga.lalu < 820) {
      const skala = 1.6 * Math.min(1, jaga.lalu / 90);
      const x = hx + s * 0.02;
      const y = hy - s * 0.34;
      g.globalAlpha = jaga.lalu < 620 ? 1 : 1 - (jaga.lalu - 620) / 200;
      g.lineCap = 'round';
      for (const [warna, lebar] of [[teduh(w.kerbau, 0.5), 0.085], [w.pratonton, 0.05]] as const) {
        g.strokeStyle = warna;
        g.lineWidth = Math.max(1.5, s * lebar * skala);
        g.beginPath();
        g.moveTo(x, y - s * 0.2 * skala);
        g.lineTo(x, y - s * 0.075 * skala);
        g.stroke();
        g.fillStyle = warna;
        bulat(g, x, y, s * (lebar * 0.62) * skala);
      }
      g.globalAlpha = 1;
    }
  }
  if (bangun >= 1) return;
  // Two "z"s rising from the head (static with reduced motion), fading out while it is awake.
  g.strokeStyle = alfa(w.pratonton, 0.9);
  g.lineWidth = Math.max(1, s * 0.024);
  g.lineJoin = 'round';
  const naik = k.gerak ? (k.t / 2200) % 1 : 0.35;
  for (const [i, uk] of [[0, 0.08], [1, 0.06]] as const) {
    const u = (naik + i * 0.5) % 1;
    const zx = hx + s * (0.1 + 0.12 * i) + s * 0.05 * u;
    const zy = hy - s * (0.34 + 0.16 * u);
    g.globalAlpha = (1 - u * 0.75) * (1 - bangun);
    g.beginPath();
    g.moveTo(zx, zy);
    g.lineTo(zx + s * uk, zy);
    g.lineTo(zx, zy + s * uk);
    g.lineTo(zx + s * uk, zy + s * uk);
    g.stroke();
    g.globalAlpha = 1;
  }
}
