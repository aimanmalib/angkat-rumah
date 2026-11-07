import { readFileSync, readdirSync } from 'node:fs';
import { bfs, buatGrid, cubaAksi, kunciTapak, mulaKeadaan, PILIHAN_LALAI, type Aksi, type Level } from '../src/rules';

/**
 * Test helper: a shortest key sequence for a level, read from levels/ and solved with the game's own rules.
 * Moves are reversible, so a BFS from the goal gives every footprint's distance; walking downhill from the start is a par path.
 */

const AKSI: [Aksi, string][] = [
  [{ jenis: 'gerak', arah: 'atas' }, 'ArrowUp'],
  [{ jenis: 'gerak', arah: 'bawah' }, 'ArrowDown'],
  [{ jenis: 'gerak', arah: 'kiri' }, 'ArrowLeft'],
  [{ jenis: 'gerak', arah: 'kanan' }, 'ArrowRight'],
  [{ jenis: 'pusing', arah: 'jam' }, 'e'],
];

export function bacaLevel(id: number): Level {
  const folder = new URL('../levels/', import.meta.url);
  const nama = readdirSync(folder).find((f) => f.startsWith(String(id).padStart(2, '0')));
  if (!nama) throw new Error(`tiada level ${id}`);
  return JSON.parse(readFileSync(new URL(nama, folder), 'utf8')) as Level;
}

export function kunciPar(level: Level): string[] {
  const grid = buatGrid(level.baris);
  const jarak = bfs(grid, level.sasaran, { x: -99, y: -99, orientasi: 'mendatar' }, PILIHAN_LALAI).jarak;
  let k = mulaKeadaan(level);
  const kunci: string[] = [];
  for (let d = jarak.get(kunciTapak(k.tapak)); d !== undefined && d > 0; d--) {
    const langkah = AKSI.map(([a, key]) => ({ baru: cubaAksi(k, a), key })).find(
      ({ baru }) => baru && jarak.get(kunciTapak(baru.tapak)) === d - 1,
    );
    if (!langkah?.baru) throw new Error(`tiada langkah turun dari jarak ${d}`);
    k = langkah.baru;
    kunci.push(langkah.key);
  }
  return kunci;
}
