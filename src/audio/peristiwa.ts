import type { NamaSfx } from '../config';
import { lantaiDiAtas, type Keadaan, type Koordinat } from '../rules';
import type { Aliran } from '../ui/aliran';
import type { Perintah } from '../ui/input';

/**
 * Which sounds a flow transition makes (PRD §4.5). Pure: given the flow before and after a command, it lists sound
 * events; the DOM layer plays them. `kokok` (the rooster) and `dengus` (the buffalo's snort) are synthesised in code,
 * every other name is a file.
 */
export type Peristiwa = NamaSfx | 'kokok' | 'dengus';

const kunci = (p: Koordinat): string => `${p.x},${p.y}`;

/** True when the floor now hangs over an `aksara` tile that it did not cover before (the rooster crows once per pass). */
function baruDiBawahLantai(sebelum: Keadaan, selepas: Keadaan, aksara: string): boolean {
  const lama = new Set(lantaiDiAtas(sebelum.grid, sebelum.tapak, aksara).map(kunci));
  return lantaiDiAtas(selepas.grid, selepas.tapak, aksara).some((p) => !lama.has(kunci(p)));
}

export function bunyiPeralihan(sebelum: Aliran, selepas: Aliran, p: Perintah): Peristiwa[] {
  if (selepas === sebelum) return [];
  if (selepas.tolakan && selepas.tolakan !== sebelum.tolakan) return ['tolak'];
  const hasil: Peristiwa[] = [];
  const bergerak = selepas.keadaan !== sebelum.keadaan;
  if (bergerak && (p.jenis === 'gerak' || p.jenis === 'pusing')) {
    hasil.push(p.jenis === 'gerak' ? 'langkah' : 'pusing');
    // A pushed buffalo wakes with a snort (v1.2.0; v1.1.0 reused the fence rustle).
    if (selepas.keadaan.kerbau !== sebelum.keadaan.kerbau) hasil.push('dengus');
    else if (baruDiBawahLantai(sebelum.keadaan, selepas.keadaan, 'c')) hasil.push('kokok', 'kibar');
    else if (baruDiBawahLantai(sebelum.keadaan, selepas.keadaan, 'f')) hasil.push('pagar');
  } else if (p.jenis === 'undo' && bergerak) {
    hasil.push('undo');
  } else if (
    selepas.skrin !== sebelum.skrin ||
    selepas.senyap !== sebelum.senyap ||
    selepas.kurangGerak !== sebelum.kurangGerak ||
    p.jenis === 'mulaSemula'
  ) {
    hasil.push('butang');
  }
  if (selepas.skrin === 'menang' && sebelum.skrin !== 'menang') hasil.push('kompang');
  if (selepas.skrin === 'kenduri' && sebelum.skrin !== 'kenduri') hasil.push('kenduri');
  return hasil;
}
