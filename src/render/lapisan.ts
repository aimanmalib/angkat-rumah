/**
 * Static layer cache (P6 performance). Parts of a scene that do not change from frame to frame (the paddy field, the
 * light wash) are painted once into an offscreen canvas of the same backing size and transform, then copied each frame.
 * The cache key carries everything the layer depends on; a resize or a new level simply misses and repaints.
 * Where no offscreen canvas can be made (unit tests with a fake context), the layer is drawn directly.
 */

interface Simpanan {
  kunci: string;
  kanvas: HTMLCanvasElement | OffscreenCanvas;
}

const simpanan = new Map<string, Simpanan>();

function buatKanvas(lebar: number, tinggi: number): HTMLCanvasElement | OffscreenCanvas | null {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(lebar, tinggi);
  if (typeof document !== 'undefined') return Object.assign(document.createElement('canvas'), { width: lebar, height: tinggi });
  return null;
}

/** Draws layer `nama` from cache, repainting with `lukis` (same transform as `g`) when `kunci` or the canvas size changed. */
export function lapisanTetap(
  g: CanvasRenderingContext2D,
  nama: string,
  kunci: string,
  lukis: (c: CanvasRenderingContext2D) => void,
): void {
  const sasaran = g.canvas as HTMLCanvasElement | undefined;
  const m = typeof g.getTransform === 'function' ? g.getTransform() : null;
  if (!sasaran || !m) return lukis(g);
  const penuh = `${kunci}|${sasaran.width}x${sasaran.height}|${m.a},${m.d},${m.e},${m.f}`;
  let s = simpanan.get(nama);
  if (!s || s.kunci !== penuh) {
    const kanvas = buatKanvas(sasaran.width, sasaran.height);
    const c = kanvas?.getContext('2d') as CanvasRenderingContext2D | null | undefined;
    if (!kanvas || !c) return lukis(g);
    c.setTransform(m);
    lukis(c);
    s = { kunci: penuh, kanvas };
    simpanan.set(nama, s);
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(s.kanvas, 0, 0);
  g.restore();
}
