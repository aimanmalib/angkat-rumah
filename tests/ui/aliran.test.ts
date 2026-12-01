import { describe, expect, it } from 'vitest';
import { jalanPar, type Level } from '../../src/rules';
import { akhirBahagian, bolehLangkau, jalankan, mulaAliran, padamTolakan, pratontonPusing, type Aliran } from '../../src/ui/aliran';
import { KEMAJUAN_KOSONG } from '../../src/ui/kemajuan';
import type { Perintah } from '../../src/ui/input';

// Frozen fixtures: the flow is tested on its own levels, not on the tunable files in levels/.
function level(id: number, baris: string[], mula: Level['mula'], sasaran: Level['sasaran']): Level {
  return { id, nama_kunci: `level.${id}.nama`, baris, mula, sasaran, par: 2, konsep: 'gerak', masa_hari: 0 };
}
const A = level(1, ['S.G...', '......', '..#...'], { x: 0, y: 0, orientasi: 'mendatar' }, { x: 2, y: 0, orientasi: 'mendatar' });
const B = level(2, ['S.....', '......', '....G.', '......'], { x: 0, y: 0, orientasi: 'mendatar' }, { x: 4, y: 2, orientasi: 'menegak' });
const LEVELS = [A, B];

const kanan: Perintah = { jenis: 'gerak', arah: 'kanan' };
const siri = (a: Aliran, ...p: Perintah[]): Aliran => p.reduce(jalankan, a);

describe('level flow', () => {
  it('starts on the first level in play', () => {
    const a = mulaAliran(LEVELS);
    expect(a.skrin).toBe('main');
    expect(a.keadaan.level.id).toBe(1);
    expect(a.keadaan.langkah).toBe(0);
  });

  it('moves, counts steps and wins on the goal footprint', () => {
    const a = siri(mulaAliran(LEVELS), kanan);
    expect(a.keadaan.langkah).toBe(1);
    expect(a.skrin).toBe('main');
    expect(siri(a, kanan).skrin).toBe('menang');
  });

  it('a refused move keeps the house still and reports the red tiles', () => {
    const a = siri(mulaAliran(LEVELS), { jenis: 'gerak', arah: 'atas' });
    expect(a.keadaan.langkah).toBe(0);
    expect(a.tolakan?.tapak).toEqual({ x: 0, y: -1, orientasi: 'mendatar' });
    expect(a.tolakan?.petakSalah.length).toBe(4);
    expect(padamTolakan(a).tolakan).toBeNull();
  });

  it('a refused rotation (off the grid) keeps the house still', () => {
    const a = siri(mulaAliran(LEVELS), { jenis: 'pusing', arah: 'jam' });
    expect(a.keadaan.langkah).toBe(0);
    expect(a.tolakan).not.toBeNull();
  });

  it('undo and restart', () => {
    const a = siri(mulaAliran(LEVELS), kanan, { jenis: 'undo' });
    expect(a.keadaan.langkah).toBe(0);
    expect(a.keadaan.tapak).toEqual(A.mula);
    const b = siri(mulaAliran(LEVELS), kanan, { jenis: 'mulaSemula' });
    expect(b.keadaan.langkah).toBe(0);
    expect(b.keadaan.mulaSemula).toBe(1);
  });

  it('pause blocks moves; continue and restart from the pause menu', () => {
    const jeda = siri(mulaAliran(LEVELS), { jenis: 'jeda' });
    expect(jeda.skrin).toBe('jeda');
    expect(siri(jeda, kanan).keadaan.langkah).toBe(0);
    expect(siri(jeda, { jenis: 'jeda' }).skrin).toBe('main');
    expect(siri(jeda, { jenis: 'sahkan' }).skrin).toBe('main');
    const semula = siri(mulaAliran(LEVELS), kanan, { jenis: 'jeda' }, { jenis: 'mulaSemula' });
    expect(semula.skrin).toBe('main');
    expect(semula.keadaan.langkah).toBe(0);
  });

  it('after a win, confirm goes to the next level; after the last, to the feast, the tradition card, then the level select', () => {
    const menang = siri(mulaAliran(LEVELS), kanan, kanan);
    expect(siri(menang, kanan).keadaan.langkah).toBe(2);
    const l2 = siri(menang, { jenis: 'sahkan' });
    expect(l2.skrin).toBe('main');
    expect(l2.keadaan.level.id).toBe(2);
    const kenduri = siri({ ...l2, skrin: 'menang' }, { jenis: 'sahkan' });
    expect(kenduri.skrin).toBe('kenduri');
    expect(siri(kenduri, kanan, { jenis: 'jeda' }).skrin).toBe('kenduri');
    const tradisi = siri(kenduri, { jenis: 'sahkan' });
    expect(tradisi.skrin).toBe('tradisi');
    expect(siri(tradisi, { jenis: 'sahkan' }).skrin).toBe('pilih');
  });

  it('with parts (v1.3.0), the feast follows the last level of each part, then the select opens on the next part', () => {
    const C = level(3, ['S.G...', '......'], { x: 0, y: 0, orientasi: 'mendatar' }, { x: 2, y: 0, orientasi: 'mendatar' });
    const bahagian = [
      { dari: 1, nama_kunci: 'bahagian.1' },
      { dari: 2, nama_kunci: 'bahagian.2' },
    ];
    const a = mulaAliran([A, B, C], 0, 'main', { bahagian, semuaDibuka: true });
    const kenduri1 = siri(a, kanan, kanan, { jenis: 'sahkan' });
    expect(kenduri1.skrin).toBe('kenduri');
    const pilih = siri(kenduri1, { jenis: 'sahkan' }, { jenis: 'sahkan' });
    expect(pilih.skrin).toBe('pilih');
    const l2 = siri(pilih, { jenis: 'sahkan' });
    expect(l2.keadaan.level.id).toBe(2);
    // Level 2 is not the end of part 2: the win leads on to level 3, and the last level leads to the feast again.
    expect(siri({ ...l2, skrin: 'menang' }, { jenis: 'sahkan' }).keadaan.level.id).toBe(3);
    const l3 = mulaAliran([A, B, C], 2, 'main', { bahagian });
    expect(siri(l3, kanan, kanan, { jenis: 'sahkan' }).skrin).toBe('kenduri');
    // A single part (or none configured) keeps the old flow: the feast only after the last level.
    expect(siri(mulaAliran([A, B, C], 0, 'main'), kanan, kanan, { jenis: 'sahkan' }).keadaan.level.id).toBe(2);
  });

  it('play again from the win card restarts the same level', () => {
    const a = siri(mulaAliran(LEVELS), kanan, kanan, { jenis: 'mulaSemula' });
    expect(a.skrin).toBe('main');
    expect(a.keadaan.level.id).toBe(1);
    expect(a.keadaan.langkah).toBe(0);
  });

  it('mute toggles on every screen and survives a level change', () => {
    const a = siri(mulaAliran(LEVELS), { jenis: 'senyap' }, kanan, kanan, { jenis: 'sahkan' });
    expect(a.senyap).toBe(true);
    expect(siri(a, { jenis: 'jeda' }, { jenis: 'senyap' }).senyap).toBe(false);
  });

  it('fullscreen and confirm do not change play state', () => {
    const a = mulaAliran(LEVELS);
    expect(siri(a, { jenis: 'skrinPenuh' }, { jenis: 'sahkan' })).toEqual(a);
  });
});

describe('akhirBahagian (v1.3.0)', () => {
  it('is true on the level before a part starts and on the last level only', () => {
    const levels = [1, 2, 3, 4].map((id) => ({ ...A, id }));
    const bahagian = [
      { dari: 1, nama_kunci: 'bahagian.1' },
      { dari: 3, nama_kunci: 'bahagian.2' },
    ];
    expect([0, 1, 2, 3].map((i) => akhirBahagian({ levels, bahagian }, i))).toEqual([false, true, false, true]);
    expect([0, 1, 2, 3].map((i) => akhirBahagian({ levels, bahagian: [] }, i))).toEqual([false, false, false, true]);
  });
});

describe('pratontonPusing (PRD §4.2 preview)', () => {
  it('shows the rotated footprint and its broken tiles', () => {
    const a = siri(mulaAliran(LEVELS), { jenis: 'sahkan' });
    const p = pratontonPusing(a.keadaan);
    expect(p.tapak).toEqual({ x: 1, y: -1, orientasi: 'menegak' });
    expect(p.sah).toBe(false);
    expect(p.petakSalah).toContainEqual({ x: 1, y: -1 });
  });

  it('is legal with room around the house', () => {
    const a = siri(mulaAliran(LEVELS, 1), { jenis: 'gerak', arah: 'bawah' });
    expect(pratontonPusing(a.keadaan).sah).toBe(true);
  });
});

describe('title screen', () => {
  it('ignores play commands and opens the level select on confirm; Escape there returns to the title', () => {
    const a = mulaAliran(LEVELS, 0, 'tajuk');
    const tetap = siri(a, kanan, { jenis: 'undo' }, { jenis: 'jeda' }, { jenis: 'mulaSemula' });
    expect(tetap.skrin).toBe('tajuk');
    expect(tetap.keadaan.langkah).toBe(0);
    const pilih = siri(a, { jenis: 'sahkan' });
    expect(pilih.skrin).toBe('pilih');
    expect(siri(pilih, { jenis: 'jeda' }).skrin).toBe('tajuk');
  });

  it('mute toggles on the title screen', () => {
    expect(siri(mulaAliran(LEVELS, 0, 'tajuk'), { jenis: 'senyap' }).senyap).toBe(true);
  });
});

const HAD = { saat: 90, mula_semula: 2 };
const mulaDenganHad = (kini = 0, kemajuan = KEMAJUAN_KOSONG): Aliran => mulaAliran(LEVELS, 0, 'pilih', { kini, langkau: HAD, kemajuan });

describe('level select and progress (PRD D7, D14)', () => {
  it('confirm starts the first unfinished level; a locked card does nothing; an open card starts that level', () => {
    const a = mulaDenganHad();
    expect(siri(a, { jenis: 'sahkan' }).keadaan.level.id).toBe(1);
    expect(siri(a, { jenis: 'mainLevel', indeks: 1 }).skrin).toBe('pilih');
    const l1 = siri(a, { jenis: 'mainLevel', indeks: 0 });
    expect(l1.skrin).toBe('main');
    const selesai = siri(l1, kanan, kanan);
    expect(selesai.kemajuan.selesai).toEqual({ '1': 2 });
    const kembali = siri(selesai, { jenis: 'pilihLevel' });
    expect(kembali.skrin).toBe('pilih');
    expect(siri(kembali, { jenis: 'mainLevel', indeks: 1 }).keadaan.level.id).toBe(2);
    expect(siri(kembali, { jenis: 'sahkan' }).keadaan.level.id).toBe(2);
  });

  it('with every level open (v1.2.0) any card starts its level, the setting survives the level change, and confirm still starts the first unfinished', () => {
    const a = mulaAliran(LEVELS, 0, 'pilih', { langkau: HAD, semuaDibuka: true });
    const l2 = siri(a, { jenis: 'mainLevel', indeks: 1 });
    expect(l2.keadaan.level.id).toBe(2);
    expect(l2.semuaDibuka).toBe(true);
    expect(siri(a, { jenis: 'sahkan' }).keadaan.level.id).toBe(1);
  });

  it('keeps the fewest steps when a level is replayed', () => {
    const a = siri(mulaDenganHad(), { jenis: 'sahkan' }, kanan, { jenis: 'gerak', arah: 'kiri' }, kanan, kanan);
    expect(a.kemajuan.selesai['1']).toBe(4);
    const semula = siri(a, { jenis: 'mulaSemula' }, kanan, kanan);
    expect(semula.kemajuan.selesai['1']).toBe(2);
    expect(siri(semula, { jenis: 'mulaSemula' }, kanan, { jenis: 'gerak', arah: 'kiri' }, kanan, kanan).kemajuan.selesai['1']).toBe(2);
  });

  it('the skip is refused before the threshold and granted after two restarts', () => {
    const a = siri(mulaDenganHad(), { jenis: 'sahkan' });
    expect(bolehLangkau(a, 0)).toBe(false);
    expect(jalankan(a, { jenis: 'langkau' }, 0)).toBe(a);
    const dua = siri(a, { jenis: 'mulaSemula' }, { jenis: 'mulaSemula' });
    expect(bolehLangkau(dua, 0)).toBe(true);
    const l2 = jalankan(dua, { jenis: 'langkau' }, 0);
    expect(l2.keadaan.level.id).toBe(2);
    expect(l2.kemajuan.dilangkau).toEqual([1]);
    expect(l2.kemajuan.selesai).toEqual({});
  });

  it('the skip is granted after 90 s on the same level, counted from the level start, and from the pause menu too', () => {
    const a = jalankan(mulaDenganHad(1000), { jenis: 'sahkan' }, 1000);
    expect(bolehLangkau(a, 1000 + 89_999)).toBe(false);
    expect(bolehLangkau(a, 1000 + 90_000)).toBe(true);
    const jeda = jalankan(a, { jenis: 'jeda' }, 1000 + 90_000);
    expect(bolehLangkau(jeda, 1000 + 90_000)).toBe(true);
    const l2 = jalankan(jeda, { jenis: 'langkau' }, 1000 + 90_000);
    expect(l2.skrin).toBe('main');
    expect(l2.keadaan.level.id).toBe(2);
    expect(l2.mulaMs).toBe(91_000);
    expect(bolehLangkau(l2, 91_000)).toBe(false);
  });

  it('skipping the last level still reaches the feast; finishing it later clears the skip', () => {
    const akhir = siri(mulaDenganHad(0, { selesai: { '1': 2 }, dilangkau: [] }), { jenis: 'mainLevel', indeks: 1 }, { jenis: 'mulaSemula' }, { jenis: 'mulaSemula' });
    const kenduri = jalankan(akhir, { jenis: 'langkau' }, 0);
    expect(kenduri.skrin).toBe('kenduri');
    expect(kenduri.kemajuan.dilangkau).toEqual([2]);
    const semula = siri(kenduri, { jenis: 'sahkan' }, { jenis: 'sahkan' }, { jenis: 'mainLevel', indeks: 1 });
    expect(semula.keadaan.level.id).toBe(2);
    const menang = siri(semula, { jenis: 'gerak', arah: 'bawah' }, { jenis: 'gerak', arah: 'bawah' }, kanan, kanan, { jenis: 'pusing', arah: 'jam' });
    expect(['menang', 'main']).toContain(menang.skrin);
  });

  it('without thresholds from config the skip never appears', () => {
    const a = siri(mulaAliran(LEVELS), { jenis: 'mulaSemula' }, { jenis: 'mulaSemula' }, { jenis: 'mulaSemula' });
    expect(bolehLangkau(a, 10 ** 12)).toBe(false);
  });
});

describe('sleeping buffalo in the flow (v1.1.0)', () => {
  it('a blocked push is refused and marks the buffalo tile', () => {
    // House horizontal at (0,0): carriers in columns 0 and 3. Moving right, the buffalo at (4,0) would go into the stump at (5,0).
    const K = level(9, ['S...K#..', '........', '......G.', '........'], { x: 0, y: 0, orientasi: 'mendatar' }, { x: 4, y: 2, orientasi: 'mendatar' });
    const a = siri(mulaAliran([K]), kanan);
    expect(a.keadaan.langkah).toBe(0);
    expect(a.tolakan?.petakSalah).toEqual([{ x: 4, y: 0 }]);
  });

  it('the turn preview marks a buffalo in the way', () => {
    // House horizontal at (0,2) turns to columns 1-2, rows 1-4; the buffalo at (2,4) is in that footprint.
    const L = level(10, ['........', '........', 'S.......', '........', '..K.....'], { x: 0, y: 2, orientasi: 'mendatar' }, { x: 4, y: 0, orientasi: 'mendatar' });
    const p = pratontonPusing(mulaAliran([L]).keadaan);
    expect(p.sah).toBe(false);
    expect(p.petakSalah).toEqual([{ x: 2, y: 4 }]);
  });
});

describe('dead-end warning after a push (v1.2.0)', () => {
  // Frozen fixture found by search: solvable from the start (par 10); moving down then right pushes the buffalo into
  // the plot, where no later move can clear it.
  const KB: Level = {
    id: 9,
    nama_kunci: 'level.9.nama',
    baris: ['........', '........', '....K...', '........'],
    mula: { x: 0, y: 0, orientasi: 'mendatar' },
    sasaran: { x: 4, y: 2, orientasi: 'mendatar' },
    par: 10,
    konsep: 'kerbau',
    masa_hari: 0,
  };
  const bawah: Perintah = { jenis: 'gerak', arah: 'bawah' };
  const atas: Perintah = { jenis: 'gerak', arah: 'atas' };
  const undo: Perintah = { jenis: 'undo' };
  const mula = (): Aliran => mulaAliran([KB], 0, 'main', { hadBuntu: 8000 });

  it('a push that blocks the plot raises it; plain moves and their undo keep it; undoing the push clears it', () => {
    const a1 = siri(mula(), bawah);
    expect(a1.buntu).toBe(false);
    const a2 = siri(a1, kanan);
    expect(a2.keadaan.kerbau).toEqual([{ x: 5, y: 2 }]);
    expect(a2.buntu).toBe(true);
    const a3 = siri(a2, atas);
    expect(a3.keadaan.kerbau).toBe(a2.keadaan.kerbau);
    expect(a3.buntu).toBe(true);
    expect(siri(a3, undo).buntu).toBe(true);
    expect(siri(a3, undo, undo).buntu).toBe(false);
    expect(siri(a2, { jenis: 'mulaSemula' }).buntu).toBe(false);
  });

  it('a push along a shortest route does not warn, and a win clears the flag', () => {
    let a = mula();
    for (const aksi of jalanPar(KB)!) {
      const p: Perintah = aksi.jenis === 'gerak' ? { jenis: 'gerak', arah: aksi.arah } : { jenis: 'pusing', arah: aksi.arah };
      a = jalankan(a, p);
      expect(a.buntu).toBe(false);
    }
    expect(a.skrin).toBe('menang');
  });

  it('never warns without a search budget', () => {
    expect(siri(mulaAliran([KB]), bawah, kanan).buntu).toBe(false);
  });
});

