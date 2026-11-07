import { semakLevel, type HadGrid, type Level } from '../rules';

/** All level files are bundled at build time (no runtime fetch per level; zip-safe). */
const FAIL = import.meta.glob<Level>('../../levels/*.json', { eager: true, import: 'default' });

/** Validated levels sorted by id. Throws with every problem listed, so a broken level fails loudly in tests and boot. */
export function semuaLevel(had: HadGrid): Level[] {
  const salah: string[] = [];
  const levels: Level[] = [];
  for (const [laluan, d] of Object.entries(FAIL)) {
    const s = semakLevel(d, had);
    if (s.length) salah.push(`${laluan}: ${s.join('; ')}`);
    else levels.push(d);
  }
  if (salah.length) throw new Error(salah.join('\n'));
  return levels.sort((a, b) => a.id - b.id);
}
