import { describe, expect, it } from 'vitest';
import type { Level } from '../../src/rules';
import { jalankan, mulaAliran, padamTolakan, pratontonPusing, type Aliran } from '../../src/ui/aliran';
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

  it('after a win, confirm goes to the next level; after the last, to the done card, then back to level 1', () => {
    const menang = siri(mulaAliran(LEVELS), kanan, kanan);
    expect(siri(menang, kanan).keadaan.langkah).toBe(2);
    const l2 = siri(menang, { jenis: 'sahkan' });
    expect(l2.skrin).toBe('main');
    expect(l2.keadaan.level.id).toBe(2);
    const habis = siri({ ...l2, skrin: 'menang' }, { jenis: 'sahkan' });
    expect(habis.skrin).toBe('habis');
    expect(siri(habis, { jenis: 'sahkan' }).keadaan.level.id).toBe(1);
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
  it('ignores play commands and starts level 1 on confirm', () => {
    const a = mulaAliran(LEVELS, 0, 'tajuk');
    const tetap = siri(a, kanan, { jenis: 'undo' }, { jenis: 'jeda' }, { jenis: 'mulaSemula' });
    expect(tetap.skrin).toBe('tajuk');
    expect(tetap.keadaan.langkah).toBe(0);
    const main = siri(a, { jenis: 'sahkan' });
    expect(main.skrin).toBe('main');
    expect(main.keadaan.level.id).toBe(1);
  });

  it('mute toggles on the title screen', () => {
    expect(siri(mulaAliran(LEVELS, 0, 'tajuk'), { jenis: 'senyap' }).senyap).toBe(true);
  });
});
