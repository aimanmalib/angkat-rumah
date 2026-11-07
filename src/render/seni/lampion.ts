import { ayun, type Konteks } from './konteks';
import { alfa, campur, teduh } from './warna';

/** A sagging string of `n` paper lanterns between two points; they glow once the lamps are lit (title and feast scenes). */
export function lampion(k: Konteks, a: { x: number; y: number }, b: { x: number; y: number }, n: number, kendur = 46): void {
  const { g, cfg } = k;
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
    lampionTunggal(k, x + goyang, y, i);
  }
}

/** One paper lantern hanging from (x, y); `i` picks its colour. Also used for the lanterns released at a win (P6). */
export function lampionTunggal(k: Konteks, x: number, y: number, i: number, skala = 1, nyala = k.lampu): void {
  const { g, cfg } = k;
  const warna = i % 3 === 0 ? k.p.baju : campur(k.p.batu_alas, k.p.baju, (i % 3) * 0.3);
  if (nyala) {
    const r = g.createRadialGradient(x, y + 6 * skala, 1, x, y + 6 * skala, 26 * skala);
    r.addColorStop(0, alfa(cfg.seni.isyarat.lampu, 0.55));
    r.addColorStop(1, alfa(cfg.seni.isyarat.lampu, 0));
    g.fillStyle = r;
    g.fillRect(x - 30 * skala, y - 24 * skala, 60 * skala, 60 * skala);
  }
  g.fillStyle = nyala ? campur(warna, cfg.seni.isyarat.lampu, 0.35) : warna;
  g.beginPath();
  g.ellipse(x, y + 7 * skala, 6.5 * skala, 8.5 * skala, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = teduh(warna, 0.5);
  g.fillRect(x - 3 * skala, y - 2 * skala, 6 * skala, 2.5 * skala);
}
