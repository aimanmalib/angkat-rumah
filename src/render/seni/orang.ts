import { ayun, bulat, segiBulat, type Konteks } from './konteks';
import { campur, pilih, rawak, teduh } from './warna';

/** One bearer seen from above (PRD §4.4): round head and shoulders, two step frames, a slight sway when standing. */

export interface Orang {
  /** Centre in the current drawing frame. */
  x: number;
  y: number;
  /** Facing angle in radians (0 = +x). */
  hadap: number;
  /** Seed for skin, hair, shirt and headwear, so a bearer keeps the same look. */
  benih: number;
}

type Tutup = 'kopiah' | 'tudung' | 'rambut' | 'ikat';
const TUTUP: readonly Tutup[] = ['kopiah', 'tudung', 'rambut', 'ikat', 'rambut', 'kopiah'];

/** `langkah`: 0 or 1 step frame while walking, null while standing. */
export function lukisOrang(k: Konteks, o: Orang, saiz: number, langkah: 0 | 1 | null): void {
  const { g, cfg } = k;
  const kulit = pilih(cfg.seni.kulit, rawak(o.benih, 1));
  const rambut = pilih(cfg.seni.rambut, rawak(o.benih, 2));
  const baju = pilih(cfg.seni.baju, rawak(o.benih, 3));
  const tutup = pilih(TUTUP, rawak(o.benih, 4));
  const goyang = langkah === null ? ayun(k, cfg.seni.goyang_ms, o.benih) * saiz * 0.05 : 0;
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.hadap + goyang * 0.08);
  g.translate(0, goyang);
  // Feet: alternate forward on the two step frames.
  const kaki = langkah === null ? 0 : langkah === 0 ? 1 : -1;
  g.fillStyle = teduh(kulit, 0.35);
  bulat(g, saiz * 0.18 * kaki + saiz * 0.05, -saiz * 0.16, saiz * 0.08);
  bulat(g, -saiz * 0.18 * kaki + saiz * 0.05, saiz * 0.16, saiz * 0.08);
  // Shoulders (shirt), arms raised to the pole on the shoulder.
  g.fillStyle = teduh(baju, 0.15);
  segiBulat(g, -saiz * 0.2, -saiz * 0.42, saiz * 0.36, saiz * 0.84, saiz * 0.18);
  g.fill();
  g.fillStyle = baju;
  segiBulat(g, -saiz * 0.17, -saiz * 0.38, saiz * 0.3, saiz * 0.76, saiz * 0.15);
  g.fill();
  g.fillStyle = kulit;
  bulat(g, saiz * 0.16, -saiz * 0.34, saiz * 0.08);
  bulat(g, saiz * 0.16, saiz * 0.34, saiz * 0.08);
  // Head with headwear.
  g.fillStyle = kulit;
  bulat(g, saiz * 0.02, 0, saiz * 0.17);
  switch (tutup) {
    case 'kopiah':
      g.fillStyle = teduh(rambut, -0.05);
      bulat(g, -saiz * 0.02, 0, saiz * 0.15);
      break;
    case 'tudung':
      g.fillStyle = campur(baju, '#ffffff', 0.35);
      bulat(g, -saiz * 0.03, 0, saiz * 0.2);
      g.fillStyle = kulit;
      g.beginPath();
      g.ellipse(saiz * 0.1, 0, saiz * 0.07, saiz * 0.1, 0, 0, Math.PI * 2);
      g.fill();
      break;
    case 'ikat':
      g.fillStyle = rambut;
      g.beginPath();
      g.arc(saiz * 0.02, 0, saiz * 0.17, Math.PI * 0.5, Math.PI * 1.5);
      g.fill();
      g.strokeStyle = campur(baju, '#ffffff', 0.5);
      g.lineWidth = saiz * 0.06;
      g.beginPath();
      g.arc(saiz * 0.02, 0, saiz * 0.15, Math.PI * 0.3, Math.PI * 1.7);
      g.stroke();
      break;
    case 'rambut':
      g.fillStyle = rambut;
      g.beginPath();
      g.arc(saiz * 0.02, 0, saiz * 0.17, Math.PI * 0.55, Math.PI * 1.45);
      g.fill();
      break;
  }
  g.restore();
}
