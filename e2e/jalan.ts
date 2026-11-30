import { readFileSync, readdirSync } from 'node:fs';
import { jalanPar, PILIHAN_LALAI, type Arah, type Level } from '../src/rules';

/**
 * Test helper: a shortest key sequence for a level, read from levels/ and solved with the game's own rules. The search
 * runs forward from the start over the house and the buffaloes (v1.1.0), because a push cannot be walked back.
 */

const KEKUNCI: Record<Arah, string> = { atas: 'ArrowUp', bawah: 'ArrowDown', kiri: 'ArrowLeft', kanan: 'ArrowRight' };

export function bacaLevel(id: number): Level {
  const folder = new URL('../levels/', import.meta.url);
  const nama = readdirSync(folder).find((f) => f.startsWith(String(id).padStart(2, '0')));
  if (!nama) throw new Error(`tiada level ${id}`);
  return JSON.parse(readFileSync(new URL(nama, folder), 'utf8')) as Level;
}

export function kunciPar(level: Level): string[] {
  const jalan = jalanPar(level, PILIHAN_LALAI);
  if (!jalan) throw new Error(`level ${level.id} tidak boleh diselesaikan`);
  return jalan.map((a) => (a.jenis === 'gerak' ? KEKUNCI[a.arah] : 'e'));
}
