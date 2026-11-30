import { PETAK_KERBAU, PETAK_SEMUA, type Grid, type Koordinat } from './jenis';

/** Builds a grid from level rows. Throws on ragged rows or unknown characters; `semakLevel` reports the same nicely. */
export function buatGrid(baris: readonly string[]): Grid {
  const tinggi = baris.length;
  const lebar = baris[0]?.length ?? 0;
  if (tinggi === 0 || lebar === 0) throw new Error('grid kosong');
  baris.forEach((b, y) => {
    if (b.length !== lebar) throw new Error(`baris ${y} panjang ${b.length}, bukan ${lebar}`);
    for (const ch of b) {
      if (!(PETAK_SEMUA as readonly string[]).includes(ch)) throw new Error(`aksara '${ch}' tidak dikenali pada baris ${y}`);
    }
  });
  // A buffalo's starting tile is ground on the grid; the buffalo itself is game state (see `kerbauMula`).
  return { lebar, tinggi, baris: baris.map((b) => b.split(PETAK_KERBAU).join('.')) };
}

/** Starting tiles of the sleeping buffaloes in level rows (v1.1.0), top to bottom, then left to right. */
export function kerbauMula(baris: readonly string[]): Koordinat[] {
  const hasil: Koordinat[] = [];
  baris.forEach((b, y) => {
    for (let x = 0; x < b.length; x++) if (b[x] === PETAK_KERBAU) hasil.push({ x, y });
  });
  return hasil;
}

export function dalamGrid(grid: Grid, p: Koordinat): boolean {
  return p.x >= 0 && p.y >= 0 && p.x < grid.lebar && p.y < grid.tinggi;
}

/** Tile character at a coordinate, or `undefined` outside the grid. */
export function petakDi(grid: Grid, p: Koordinat): string | undefined {
  if (!dalamGrid(grid, p)) return undefined;
  return grid.baris[p.y]?.[p.x];
}

/** All coordinates holding a given character (used for anchors and for counting features in tests). */
export function cariPetak(grid: Grid, aksara: string): Koordinat[] {
  const hasil: Koordinat[] = [];
  grid.baris.forEach((b, y) => {
    for (let x = 0; x < b.length; x++) if (b[x] === aksara) hasil.push({ x, y });
  });
  return hasil;
}
