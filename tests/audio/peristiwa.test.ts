import { describe, expect, it } from 'vitest';
import { bunyiPeralihan } from '../../src/audio/peristiwa';
import type { Level } from '../../src/rules';
import { jalankan, mulaAliran, type Aliran } from '../../src/ui/aliran';
import type { Perintah } from '../../src/ui/input';

// Frozen fixtures (not the tunable files in levels/). The house starts horizontal at the top left: floor tiles are
// columns 1 and 2 of its two rows, feet are columns 0 and 3 (PRD §4.1).
function level(id: number, baris: string[], mula: Level['mula'], sasaran: Level['sasaran']): Level {
  return { id, nama_kunci: `level.${id}.nama`, baris, mula, sasaran, par: 2, konsep: 'gerak', masa_hari: 0 };
}
const AYAM_PAGAR = level(
  1,
  ['S.....', '......', '.c....', '......', '..f...', 'G.....', '......'],
  { x: 0, y: 0, orientasi: 'mendatar' },
  { x: 0, y: 5, orientasi: 'mendatar' },
);
const MENANG = level(2, ['S.G...', '......', '......'], { x: 0, y: 0, orientasi: 'mendatar' }, { x: 2, y: 0, orientasi: 'mendatar' });
const LAPANG = level(3, ['........', '........', '........', '..S.....', '........', '........', '......G.', '........'], { x: 2, y: 3, orientasi: 'mendatar' }, { x: 6, y: 6, orientasi: 'mendatar' });
const LEVELS = [AYAM_PAGAR, MENANG, LAPANG];

const bawah: Perintah = { jenis: 'gerak', arah: 'bawah' };
const atas: Perintah = { jenis: 'gerak', arah: 'atas' };
const kanan: Perintah = { jenis: 'gerak', arah: 'kanan' };

/** Applies one command and returns its sound events. */
function langkah(a: Aliran, p: Perintah): [Aliran, string[]] {
  const b = jalankan(a, p, 0);
  return [b, bunyiPeralihan(a, b, p)];
}

describe('bunyiPeralihan (PRD §4.5)', () => {
  it('a step on grass, then the rooster once when the floor first covers it, then the fence brush', () => {
    let a = mulaAliran(LEVELS, 0);
    let bunyi: string[];
    [a, bunyi] = langkah(a, bawah);
    expect(bunyi).toEqual(['langkah', 'kokok', 'kibar']);
    [a, bunyi] = langkah(a, bawah);
    expect(bunyi).toEqual(['langkah']);
    [, bunyi] = langkah(a, bawah);
    expect(bunyi).toEqual(['langkah', 'pagar']);
  });

  it('a refused move knocks, nothing else', () => {
    const [, bunyi] = langkah(mulaAliran(LEVELS, 0), atas);
    expect(bunyi).toEqual(['tolak']);
  });

  it('a rotation creaks', () => {
    const [b, bunyi] = langkah(mulaAliran(LEVELS, 2), { jenis: 'pusing', arah: 'jam' });
    expect(b.keadaan.tapak.orientasi).toBe('menegak');
    expect(bunyi).toEqual(['pusing']);
  });

  it('undo has its own sound only when something was undone', () => {
    const a = mulaAliran(LEVELS, 2);
    expect(langkah(a, { jenis: 'undo' })[1]).toEqual([]);
    const [b] = langkah(a, kanan);
    expect(langkah(b, { jenis: 'undo' })[1]).toEqual(['undo']);
  });

  it('winning adds the three kompang hits to the last step', () => {
    const [b] = langkah(mulaAliran(LEVELS, 1), kanan);
    const [c, bunyi] = langkah(b, kanan);
    expect(c.skrin).toBe('menang');
    expect(bunyi).toEqual(['langkah', 'kompang']);
  });

  it('menus click; a command that changes nothing is silent', () => {
    const a = mulaAliran(LEVELS, 2);
    expect(langkah(a, { jenis: 'jeda' })[1]).toEqual(['butang']);
    expect(langkah(a, { jenis: 'senyap' })[1]).toEqual(['butang']);
    expect(langkah(a, { jenis: 'mulaSemula' })[1]).toEqual(['butang']);
    expect(langkah(a, { jenis: 'sahkan' })[1]).toEqual([]);
    const jeda = jalankan(a, { jenis: 'jeda' });
    expect(langkah(jeda, { jenis: 'tetapan' })[1]).toEqual(['butang']);
  });

  it('the feast plays its jingle when it opens', () => {
    const akhir = { ...mulaAliran(LEVELS, 2, 'menang') };
    const [b, bunyi] = langkah(akhir, { jenis: 'sahkan' });
    expect(b.skrin).toBe('kenduri');
    expect(bunyi).toContain('kenduri');
  });
});

describe('sleeping buffalo sound (v1.1.0, snort v1.2.0)', () => {
  it('a push snorts once, a plain step does not', () => {
    // House horizontal at (0,0); buffalo at (4,0) in front of the right-hand carriers, open ground behind it.
    const K = level(9, ['S...K...', '........', '......G.', '........'], { x: 0, y: 0, orientasi: 'mendatar' }, { x: 4, y: 2, orientasi: 'mendatar' });
    const [a1, bunyi1] = langkah(mulaAliran([K]), kanan);
    expect(bunyi1).toEqual(['langkah', 'dengus']);
    const [, bunyi2] = langkah(a1, bawah);
    expect(bunyi2).toEqual(['langkah']);
  });
});
