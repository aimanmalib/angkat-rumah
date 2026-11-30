/**
 * Pure types for the rules engine (PRD §4.1, §4.2). No DOM, no window.
 * The house footprint ("tapak") is 4×2 when horizontal and 2×4 when vertical; the anchor is its top-left tile.
 */

/** Tile characters in level rows (PRD §4.1). `P`, `T`, `H` are drawing variants of `#`. */
export type Petak = '.' | '#' | 'P' | 'T' | 'H' | 'f' | 'c' | 'b' | '~' | '=' | 'S' | 'G' | 'K';

export const PETAK_SEMUA: readonly Petak[] = ['.', '#', 'P', 'T', 'H', 'f', 'c', 'b', '~', '=', 'S', 'G', 'K'];

/**
 * A sleeping buffalo (v1.1.0). In level rows `K` marks where one lies at the start; on the grid that tile is plain ground,
 * and where the buffaloes lie now is game state (`Keadaan.kerbau`), because carriers can push them.
 */
export const PETAK_KERBAU = 'K';

/** Tall obstacles: nothing of the house may be above them. */
export const PETAK_TINGGI: ReadonlySet<string> = new Set(['#', 'P', 'T', 'H']);
/** Low obstacles: the floor may pass over them, the feet may not. */
export const PETAK_RENDAH: ReadonlySet<string> = new Set(['f', 'c', 'b']);
export const PETAK_AIR = '~';
export const PETAK_TITI = '=';
/** Walkable ground. Anchors `S` and `G` are ground once the footprint is known. */
export const PETAK_TANAH: ReadonlySet<string> = new Set(['.', 'S', 'G']);

export type Orientasi = 'mendatar' | 'menegak';
export const ORIENTASI_SEMUA: readonly Orientasi[] = ['mendatar', 'menegak'];

export type Arah = 'atas' | 'bawah' | 'kiri' | 'kanan';
export const ARAH_SEMUA: readonly Arah[] = ['atas', 'bawah', 'kiri', 'kanan'];

export type ArahPusing = 'jam' | 'lawan';

export interface Koordinat {
  x: number;
  y: number;
}

/** Position of the house: anchor tile plus orientation. */
export interface Tapak extends Koordinat {
  orientasi: Orientasi;
}

/** One tile of the footprint and whether a foot (carrier) stands there. */
export interface PetakTapak extends Koordinat {
  kaki: boolean;
}

export type Konsep = 'gerak' | 'straddle' | 'lencong' | 'pusing' | 'air' | 'gabung' | 'kerbau';
export const KONSEP_SEMUA: readonly Konsep[] = ['gerak', 'straddle', 'lencong', 'pusing', 'air', 'gabung', 'kerbau'];

/** Shape of `levels/NN-slug.json` (PRD §4.1). `par` is written by `pnpm levels:par`, never by hand. */
export interface Level {
  id: number;
  nama_kunci: string;
  baris: string[];
  mula: Tapak;
  sasaran: Tapak;
  par: number;
  konsep: Konsep;
  masa_hari: number;
}

/** Parsed grid. Rows are kept as strings; `lebar` is the common row length. */
export interface Grid {
  lebar: number;
  tinggi: number;
  baris: readonly string[];
}

/** Which optional rules apply. The solver switches them off to prove a level needs them (PRD §4.2). */
export interface Peraturan {
  /** Floor-only tiles may sit above `f`, `c`, `b`, `~`. Off = those tiles block the floor too. */
  lantaiAtasRendah: boolean;
  /** Bridges `=` carry feet. Off = a bridge counts as water. */
  titi: boolean;
}

export const PERATURAN_PENUH: Readonly<Peraturan> = Object.freeze({ lantaiAtasRendah: true, titi: true });

/** A player action; both rotations count as one step (PRD §4.2). */
export type Aksi = { jenis: 'gerak'; arah: Arah } | { jenis: 'pusing'; arah: ArahPusing };
