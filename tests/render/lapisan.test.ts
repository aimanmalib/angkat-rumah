import { describe, expect, it, vi } from 'vitest';
import { lapisanTetap } from '../../src/render/lapisan';

describe('static layer cache', () => {
  it('draws straight onto the context when no offscreen canvas or transform is available (unit tests, old browsers)', () => {
    const g = {} as CanvasRenderingContext2D;
    const lukis = vi.fn();
    lapisanTetap(g, 'ujian', 'k', lukis);
    lapisanTetap(g, 'ujian', 'k', lukis);
    expect(lukis).toHaveBeenCalledTimes(2);
    expect(lukis).toHaveBeenCalledWith(g);
  });

  it('paints once per key and size, then copies; a new key repaints', () => {
    const dibuat: { setTransform: ReturnType<typeof vi.fn> }[] = [];
    class Kanvas {
      constructor(
        public width: number,
        public height: number,
      ) {}
      getContext(): unknown {
        const c = { setTransform: vi.fn() };
        dibuat.push(c);
        return c;
      }
    }
    vi.stubGlobal('OffscreenCanvas', Kanvas);
    const m = { a: 2, d: 2, e: 0, f: 0 };
    const g = {
      canvas: { width: 100, height: 50 },
      getTransform: () => m,
      save: vi.fn(),
      restore: vi.fn(),
      setTransform: vi.fn(),
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    const lukis = vi.fn();
    lapisanTetap(g, 'sawah-ujian', 'a', lukis);
    lapisanTetap(g, 'sawah-ujian', 'a', lukis);
    expect(lukis).toHaveBeenCalledTimes(1);
    expect(dibuat[0]!.setTransform).toHaveBeenCalledWith(m);
    expect(g.drawImage).toHaveBeenCalledTimes(2);
    lapisanTetap(g, 'sawah-ujian', 'b', lukis);
    expect(lukis).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
});
