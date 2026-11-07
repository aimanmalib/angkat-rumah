import { PETAK_TINGGI, saizTapak, type Grid, type Tapak } from '../../rules';

/**
 * Draw order for standing things (pure, unit tested). Tall objects overlap the tile above them, so everything standing is
 * painted from the top row down; the house is one item whose bottom row is the bottom of its footprint. Neighbour houses
 * (`H`) are grouped into one block per connected area so a 2 × 2 block draws as one house, not four.
 */

export type Lukisan =
  | { jenis: 'objek'; aksara: string; x: number; y: number; bawah: number }
  | { jenis: 'jiran'; x: number; y: number; lebar: number; tinggi: number; bawah: number }
  | { jenis: 'rumah'; bawah: number };

export function blokJiran(grid: Grid): { x: number; y: number; lebar: number; tinggi: number }[] {
  const dilawat = new Set<string>();
  const blok: { x: number; y: number; lebar: number; tinggi: number }[] = [];
  grid.baris.forEach((baris, y0) => {
    for (let x0 = 0; x0 < baris.length; x0++) {
      if (baris[x0] !== 'H' || dilawat.has(`${x0},${y0}`)) continue;
      let [minX, minY, maxX, maxY] = [x0, y0, x0, y0];
      const timbun = [[x0, y0] as const];
      dilawat.add(`${x0},${y0}`);
      while (timbun.length) {
        const [x, y] = timbun.pop()!;
        [minX, minY, maxX, maxY] = [Math.min(minX, x), Math.min(minY, y), Math.max(maxX, x), Math.max(maxY, y)];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const nx = x + dx;
          const ny = y + dy;
          if (grid.baris[ny]?.[nx] === 'H' && !dilawat.has(`${nx},${ny}`)) {
            dilawat.add(`${nx},${ny}`);
            timbun.push([nx, ny]);
          }
        }
      }
      blok.push({ x: minX, y: minY, lebar: maxX - minX + 1, tinggi: maxY - minY + 1 });
    }
  });
  return blok;
}

/** Standing items in paint order (top row first; the house after objects that share its bottom row). */
export function susunLukisan(grid: Grid, tapak: Tapak | null): Lukisan[] {
  const senarai: Lukisan[] = [];
  grid.baris.forEach((baris, y) => {
    for (let x = 0; x < baris.length; x++) {
      const a = baris[x]!;
      if (PETAK_TINGGI.has(a) && a !== 'H') senarai.push({ jenis: 'objek', aksara: a, x, y, bawah: y });
    }
  });
  for (const b of blokJiran(grid)) senarai.push({ jenis: 'jiran', ...b, bawah: b.y + b.tinggi - 1 });
  if (tapak) senarai.push({ jenis: 'rumah', bawah: tapak.y + saizTapak(tapak.orientasi).tinggi - 1 });
  return senarai
    .map((l, i) => ({ l, i }))
    .sort((a, b) => a.l.bawah - b.l.bawah || Number(a.l.jenis === 'rumah') - Number(b.l.jenis === 'rumah') || a.i - b.i)
    .map(({ l }) => l);
}
