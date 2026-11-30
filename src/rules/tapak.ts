import type { Arah, Koordinat, Orientasi, PetakTapak, Tapak } from './jenis';

/** Footprint size along its long and short axis (PRD D2: 4×2). */
export const TAPAK_PANJANG = 4;
export const TAPAK_LEBAR = 2;

/** Width and height of the footprint in tiles for an orientation. */
export function saizTapak(orientasi: Orientasi): { lebar: number; tinggi: number } {
  return orientasi === 'mendatar'
    ? { lebar: TAPAK_PANJANG, tinggi: TAPAK_LEBAR }
    : { lebar: TAPAK_LEBAR, tinggi: TAPAK_PANJANG };
}

/**
 * The 8 tiles of a footprint. Feet occupy the two end columns (horizontal) or end rows (vertical);
 * the 2×2 middle is floor only (PRD §4.1).
 */
export function petakTapak(t: Tapak): PetakTapak[] {
  const { lebar, tinggi } = saizTapak(t.orientasi);
  const hasil: PetakTapak[] = [];
  for (let dy = 0; dy < tinggi; dy++) {
    for (let dx = 0; dx < lebar; dx++) {
      const hujung = t.orientasi === 'mendatar' ? dx === 0 || dx === lebar - 1 : dy === 0 || dy === tinggi - 1;
      hasil.push({ x: t.x + dx, y: t.y + dy, kaki: hujung });
    }
  }
  return hasil;
}

export function petakKaki(t: Tapak): Koordinat[] {
  return petakTapak(t).filter((p) => p.kaki);
}

export function petakLantai(t: Tapak): Koordinat[] {
  return petakTapak(t).filter((p) => !p.kaki);
}

/** One tile in each direction (also the way a pushed buffalo moves). */
export const DELTA_ARAH: Readonly<Record<Arah, Koordinat>> = {
  atas: { x: 0, y: -1 },
  bawah: { x: 0, y: 1 },
  kiri: { x: -1, y: 0 },
  kanan: { x: 1, y: 0 },
};

/** Footprint after moving one tile; validity is checked separately. */
export function gerakTapak(t: Tapak, arah: Arah): Tapak {
  const d = DELTA_ARAH[arah];
  return { x: t.x + d.x, y: t.y + d.y, orientasi: t.orientasi };
}

/**
 * Footprint after a 90° rotation about the centre of the footprint (PRD §4.2).
 * Horizontal columns x..x+3, rows y..y+1 become vertical columns x+1..x+2, rows y-1..y+2, and back.
 * The footprint is symmetric, so clockwise and counter-clockwise land on the same tiles; the direction only matters
 * for drawing, which is why this function takes none (see `ArahPusing` in `Aksi`).
 */
export function pusingTapak(t: Tapak): Tapak {
  return t.orientasi === 'mendatar'
    ? { x: t.x + 1, y: t.y - 1, orientasi: 'menegak' }
    : { x: t.x - 1, y: t.y + 1, orientasi: 'mendatar' };
}

/** Same tiles occupied (PRD §4.2: a 180° turn counts as the same footprint). */
export function samaTapak(a: Tapak, b: Tapak): boolean {
  return a.x === b.x && a.y === b.y && a.orientasi === b.orientasi;
}

/** Stable key for sets and maps. */
export function kunciTapak(t: Tapak): string {
  return `${t.x},${t.y},${t.orientasi === 'mendatar' ? 'm' : 'n'}`;
}
