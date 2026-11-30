import { describe, expect, it } from 'vitest';
import { semakLevel, type Level } from '../../src/rules';

const HAD = { lajur_maks: 12, baris_maks: 9 };

const SAH: Level = {
  id: 1,
  nama_kunci: 'level.1.nama',
  baris: ['........', '.S..G...', '........'],
  mula: { x: 1, y: 1, orientasi: 'mendatar' },
  sasaran: { x: 4, y: 1, orientasi: 'mendatar' },
  par: 3,
  konsep: 'gerak',
  masa_hari: 0,
};

function rosak(ubah: (l: Level) => void): unknown {
  const l = structuredClone(SAH);
  ubah(l);
  return l;
}

describe('semakLevel (PRD §4.1 format)', () => {
  it('accepts a well-formed level', () => expect(semakLevel(SAH, HAD)).toEqual([]));

  it('rejects non-objects and bad scalars', () => {
    expect(semakLevel(null, HAD)).toEqual(['level bukan objek']);
    expect(semakLevel(rosak((l) => (l.id = 0)), HAD).join()).toMatch(/id/);
    expect(semakLevel(rosak((l) => (l.nama_kunci = '')), HAD).join()).toMatch(/nama_kunci/);
    expect(semakLevel(rosak((l) => (l.konsep = 'terbang' as never)), HAD).join()).toMatch(/konsep/);
    expect(semakLevel(rosak((l) => (l.masa_hari = 1.5)), HAD).join()).toMatch(/masa_hari/);
    expect(semakLevel(rosak((l) => (l.par = 2.5)), HAD).join()).toMatch(/par/);
  });

  it('rejects ragged rows and unknown characters', () => {
    expect(semakLevel(rosak((l) => (l.baris[0] = '.......')), HAD).join()).toMatch(/panjang/);
    expect(semakLevel(rosak((l) => (l.baris[0] = '....?...')), HAD).join()).toMatch(/'\?'/);
  });

  it('rejects a grid larger than the config limit', () => {
    expect(semakLevel(SAH, { lajur_maks: 7, baris_maks: 9 }).join()).toMatch(/melebihi/);
  });

  it('requires exactly one S and one G that match mula and sasaran', () => {
    expect(semakLevel(rosak((l) => (l.baris[1] = '....G...')), HAD).join()).toMatch(/satu 'S'/);
    expect(semakLevel(rosak((l) => (l.baris[0] = 'G.......')), HAD).join()).toMatch(/satu 'G'/);
    expect(semakLevel(rosak((l) => (l.mula.x = 0)), HAD).join()).toMatch(/tidak sama dengan mula/);
    expect(semakLevel(rosak((l) => (l.sasaran.y = 0)), HAD).join()).toMatch(/tidak sama dengan sasaran/);
  });

  it('rejects start or goal footprints that are illegal positions', () => {
    expect(semakLevel(rosak((l) => (l.baris[2] = '....#...')), HAD).join()).toMatch(/sasaran tidak sah/);
    expect(semakLevel(rosak((l) => (l.mula.orientasi = 'menegak')), HAD).join()).toMatch(/mula tidak sah/);
  });

  it('accepts a vertical goal when the footprint fits', () => {
    const l = rosak((x) => {
      x.baris = ['........', '.S..G...', '........', '........', '........'];
      x.sasaran = { x: 4, y: 1, orientasi: 'menegak' };
    });
    expect(semakLevel(l, HAD)).toEqual([]);
  });
});

describe('semakLevel with sleeping buffaloes (v1.1.0)', () => {
  it('rejects a buffalo that starts under the house', async () => {
    const { semakLevel } = await import('../../src/rules');
    const salah = semakLevel(
      {
        id: 1,
        nama_kunci: 'x',
        baris: ['G.......', '.S......', '..K.....', '........'],
        mula: { x: 1, y: 1, orientasi: 'mendatar' },
        sasaran: { x: 0, y: 0, orientasi: 'mendatar' },
        par: 0,
        konsep: 'kerbau',
        masa_hari: 0,
      },
      { lajur_maks: 12, baris_maks: 9 },
    );
    expect(salah).toContain('kerbau pada (2,2) di bawah tapak mula');
  });
});
