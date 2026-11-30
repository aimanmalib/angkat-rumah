import { buatGrid, cariPetak, kerbauMula } from './grid';
import { KONSEP_SEMUA, ORIENTASI_SEMUA, type Grid, type Level, type Tapak } from './jenis';
import { tapakSah } from './sah';
import { petakTapak } from './tapak';

export interface HadGrid {
  lajur_maks: number;
  baris_maks: number;
}

function nomborBulat(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v);
}

function tapakDariJson(v: unknown, nama: string, salah: string[]): Tapak | null {
  const t = v as Partial<Tapak> | null;
  if (!t || typeof t !== 'object') {
    salah.push(`${nama} bukan objek`);
    return null;
  }
  if (!nomborBulat(t.x) || !nomborBulat(t.y)) salah.push(`${nama}.x/y bukan integer`);
  if (!ORIENTASI_SEMUA.includes(t.orientasi as never)) salah.push(`${nama}.orientasi bukan mendatar/menegak`);
  return salah.length ? null : (t as Tapak);
}

/**
 * Validates a level file (PRD §4.1). Returns a list of problems; empty = valid.
 * Checks shape, grid size against config, the single `S`/`G` anchors matching `mula`/`sasaran`,
 * and that both footprints are legal positions.
 */
export function semakLevel(d: unknown, had: HadGrid): string[] {
  const salah: string[] = [];
  const l = d as Partial<Level> | null;
  if (!l || typeof l !== 'object') return ['level bukan objek'];
  if (!nomborBulat(l.id) || l.id < 1) salah.push('id bukan integer >= 1');
  if (typeof l.nama_kunci !== 'string' || !l.nama_kunci) salah.push('nama_kunci kosong');
  if (!KONSEP_SEMUA.includes(l.konsep as never)) salah.push('konsep tidak dikenali');
  if (typeof l.masa_hari !== 'number' || l.masa_hari < 0 || l.masa_hari > 1) salah.push('masa_hari 0..1');
  if (!nomborBulat(l.par) || l.par < 0) salah.push('par bukan integer >= 0 (tulis dengan pnpm levels:par)');
  if (!Array.isArray(l.baris) || !l.baris.every((b) => typeof b === 'string')) {
    salah.push('baris bukan senarai rentetan');
    return salah;
  }
  let grid: Grid;
  try {
    grid = buatGrid(l.baris);
  } catch (e) {
    salah.push((e as Error).message);
    return salah;
  }
  if (grid.lebar > had.lajur_maks || grid.tinggi > had.baris_maks) {
    salah.push(`grid ${grid.lebar}×${grid.tinggi} melebihi ${had.lajur_maks}×${had.baris_maks}`);
  }
  const mula = tapakDariJson(l.mula, 'mula', salah);
  const sasaran = tapakDariJson(l.sasaran, 'sasaran', salah);
  if (!mula || !sasaran) return salah;
  for (const [nama, aksara, t] of [
    ['mula', 'S', mula],
    ['sasaran', 'G', sasaran],
  ] as const) {
    const jangkar = cariPetak(grid, aksara);
    if (jangkar.length !== 1) salah.push(`tepat satu '${aksara}' diperlukan, ada ${jangkar.length}`);
    else if (jangkar[0]!.x !== t.x || jangkar[0]!.y !== t.y) {
      salah.push(`'${aksara}' pada (${jangkar[0]!.x},${jangkar[0]!.y}) tidak sama dengan ${nama} (${t.x},${t.y})`);
    }
    if (!tapakSah(grid, t)) salah.push(`tapak ${nama} tidak sah`);
  }
  // v1.1.0: a sleeping buffalo may not start under the house.
  const bawahMula = new Set(petakTapak(mula).map((p) => `${p.x},${p.y}`));
  for (const k of kerbauMula(l.baris)) {
    if (bawahMula.has(`${k.x},${k.y}`)) salah.push(`kerbau pada (${k.x},${k.y}) di bawah tapak mula`);
  }
  return salah;
}
