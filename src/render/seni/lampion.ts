import { ayun, type Konteks } from './konteks';
import { alfa, campur, teduh } from './warna';

/** A sagging string of `n` paper lanterns between two points; they glow once the lamps are lit (title and feast scenes). */
export function lampion(k: Konteks, a: { x: number; y: number }, b: { x: number; y: number }, n: number, kendur = 46): void {
  const { g, cfg, lampu } = k;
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
