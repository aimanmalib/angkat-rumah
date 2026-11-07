/** Shape of public/config/game.json. Code reads these values; it never stores them. */
export interface Palet {
  tanah: string;
  sawah: string;
  air: string;
  kayu: string;
  atap: string;
  pagar: string;
  daun: string;
  batu_alas: string;
  baju: string;
  langit: string;
}

/** Flat greys for the P2a placeholder renderer (`src/render/papan.ts`); the §4.4 art uses `palet` instead. */
export interface PaletKelabu {
  latar: string;
  tanah: string;
  air: string;
  tinggi: string;
  rendah: string;
  titi: string;
  garis: string;
  kaki: string;
  lantai: string;
  pengusung: string;
  garis_rumah: string;
  sasaran: string;
  pratonton: string;
  salah: string;
}

export const KUNCI_PALET_KELABU: readonly (keyof PaletKelabu)[] = [
  'latar', 'tanah', 'air', 'tinggi', 'rendah', 'titi', 'garis', 'kaki', 'lantai', 'pengusung', 'garis_rumah', 'sasaran',
  'pratonton', 'salah',
];

export interface ConfigGame {
  versi: number;
  kanvas: { lebar: number; tinggi: number; petak: number };
  grid: { lajur_maks: number; baris_maks: number; tapak: { panjang: number; lebar: number } };
  penyelesai: { had_keadaan: number };
  langkau: { saat: number; mula_semula: number };
  masa_ms: { gerak: number; pusing: number; goyang_darjah: number; tolak: number };
  lantai_alpha: number;
  lampu_mulai: number;
  sentuhan: { swipe_min_px: number; sasaran_min_px: number; jarak_min_px: number };
  had_dist_bait: number;
  palet: { pagi: Palet; senja: Palet };
  palet_kelabu: PaletKelabu;
}

export const KUNCI_PALET: readonly (keyof Palet)[] = [
  'tanah', 'sawah', 'air', 'kayu', 'atap', 'pagar', 'daun', 'batu_alas', 'baju', 'langit',
];

const HEX = /^#[0-9a-f]{6}$/i;

function nomborPositif(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

/** Returns a list of problems; empty list = valid. Pure, so tests and the loader share it. */
export function semakConfig(d: unknown): string[] {
  const salah: string[] = [];
  const c = d as Partial<ConfigGame> | null;
  if (!c || typeof c !== 'object') return ['config bukan objek'];
  if (c.versi !== 1) salah.push('versi mesti 1');
  if (!c.kanvas || !nomborPositif(c.kanvas.lebar) || !nomborPositif(c.kanvas.tinggi) || !nomborPositif(c.kanvas.petak)) {
    salah.push('kanvas tidak sah');
  }
  if (!c.grid || !nomborPositif(c.grid.lajur_maks) || !nomborPositif(c.grid.baris_maks)) salah.push('grid tidak sah');
  if (!c.langkau || !nomborPositif(c.langkau.saat) || !nomborPositif(c.langkau.mula_semula)) salah.push('langkau tidak sah');
  if (typeof c.lantai_alpha !== 'number' || c.lantai_alpha <= 0 || c.lantai_alpha > 1) salah.push('lantai_alpha 0..1');
  if (!c.masa_ms || !nomborPositif(c.masa_ms.tolak)) salah.push('masa_ms.tolak tidak sah');
  if (!c.sentuhan || !nomborPositif(c.sentuhan.swipe_min_px) || !nomborPositif(c.sentuhan.sasaran_min_px)) {
    salah.push('sentuhan tidak sah');
  }
  for (const k of KUNCI_PALET_KELABU) {
    const v = c.palet_kelabu?.[k];
    if (typeof v !== 'string' || !HEX.test(v)) salah.push(`palet_kelabu.${k} bukan #rrggbb`);
  }
  for (const waktu of ['pagi', 'senja'] as const) {
    const p = c.palet?.[waktu];
    for (const k of KUNCI_PALET) {
      if (!p || typeof p[k] !== 'string' || !HEX.test(p[k])) salah.push(`palet.${waktu}.${k} bukan #rrggbb`);
    }
  }
  return salah;
}

/** Loads the config relative to the page (works under any subfolder). */
export async function muatConfig(url = './config/game.json'): Promise<ConfigGame> {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`config ${res.status}`);
  const d: unknown = await res.json();
  const salah = semakConfig(d);
  if (salah.length) throw new Error(`config: ${salah.join('; ')}`);
  return d as ConfigGame;
}
