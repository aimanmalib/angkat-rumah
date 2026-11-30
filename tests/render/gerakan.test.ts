import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import { kemasGerakan, mulaGerakan, pose, pusatTapak, titikKaki, zarahDaun, zarahDebu, zarahLampion, type Gerakan } from '../../src/render/gerakan';
import type { Level } from '../../src/rules';
import { jalankan, mulaAliran, type Aliran } from '../../src/ui/aliran';
import type { Perintah } from '../../src/ui/input';

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
const j = cfg.juice;
const m = cfg.masa_ms;

// Frozen fixtures: an open field (goal far away) and a two-step level that is won by moving right twice.
function level(id: number, baris: string[], sasaran: Level['sasaran'], mula: Level['mula'] = { x: 0, y: 0, orientasi: 'mendatar' }): Level {
  return { id, nama_kunci: `level.${id}.nama`, baris, mula, sasaran, par: 2, konsep: 'gerak', masa_hari: 0 };
}
const LUAS = level(1, Array.from({ length: 8 }, () => '..........'), { x: 6, y: 6, orientasi: 'mendatar' }, { x: 2, y: 2, orientasi: 'mendatar' });
const DEKAT = level(2, ['........', '........', '........'], { x: 2, y: 0, orientasi: 'mendatar' });

const kanan: Perintah = { jenis: 'gerak', arah: 'kanan' };
const bawah: Perintah = { jenis: 'gerak', arah: 'bawah' };
const jam: Perintah = { jenis: 'pusing', arah: 'jam' };
const lawan: Perintah = { jenis: 'pusing', arah: 'lawan' };

/** Applies commands at the given clock readings, returning the flow and the motion state. */
function main(levels: Level[], langkah: [Perintah, number][]): { a: Aliran; g: Gerakan } {
  let a = mulaAliran(levels);
  let g = mulaGerakan(a.keadaan);
  for (const [p, kini] of langkah) {
    const b = jalankan(a, p, kini);
    g = kemasGerakan(g, a, b, p, kini, cfg);
    a = b;
  }
  return { a, g };
}

describe('move tween (PRD §4.4: 120 ms ease-out)', () => {
  it('starts where the house was, eases out, and lands on the new footprint', () => {
    const { a, g } = main([LUAS], [[kanan, 1000]]);
    const dari = pusatTapak(LUAS.mula);
    const ke = pusatTapak(a.keadaan.tapak);
    expect(pose(g, 1000, true, cfg).pusat).toEqual(dari);
    const separuh = pose(g, 1000 + m.gerak / 2, true, cfg).pusat.x;
    expect((separuh - dari.x) / (ke.x - dari.x)).toBeGreaterThan(0.5);
    expect(pose(g, 1000 + m.gerak, true, cfg).pusat).toEqual(ke);
    expect(pose(g, 1000 + m.gerak / 2, true, cfg).langkah).not.toBeNull();
    expect(pose(g, 1000 + m.gerak, true, cfg).langkah).toBeNull();
  });

  it('a move pressed mid-tween continues from the drawn position, without a jump', () => {
    const t2 = 1000 + m.gerak / 2;
    const satu = main([LUAS], [[kanan, 1000]]);
    const dua = main([LUAS], [[kanan, 1000], [bawah, t2]]);
    expect(pose(dua.g, t2, true, cfg).pusat).toEqual(pose(satu.g, t2, true, cfg).pusat);
  });

  it('with reduced motion the house snaps to its new place', () => {
    const { a, g } = main([LUAS], [[kanan, 1000]]);
    expect(pose(g, 1000, false, cfg).pusat).toEqual(pusatTapak(a.keadaan.tapak));
  });
});

describe('turn tween (PRD §4.4: 180 ms with a 3° wobble)', () => {
  it('turns +90° for E and -90° for Q, and the angle always matches the orientation', () => {
    const e = main([LUAS], [[jam, 0]]);
    const q = main([LUAS], [[lawan, 0]]);
    expect(e.g.sudut).toBeCloseTo(Math.PI / 2);
    expect(q.g.sudut).toBeCloseTo(-Math.PI / 2);
    expect(e.a.keadaan.tapak.orientasi).toBe('menegak');
    const dua = main([LUAS], [[jam, 0], [jam, 500]]);
    expect(Math.round(dua.g.sudut / (Math.PI / 2)) % 2).toBe(0);
    expect(dua.a.keadaan.tapak.orientasi).toBe('mendatar');
  });

  it('wobbles within the configured angle during the turn and is level at the end', () => {
    const { g } = main([LUAS], [[jam, 0]]);
    const had = (m.goyang_darjah * Math.PI) / 180;
    const condong = Array.from({ length: 19 }, (_, i) => pose(g, (m.pusing * i) / 18, true, cfg).condong);
    expect(Math.max(...condong.map(Math.abs))).toBeGreaterThan(had * 0.5);
    expect(Math.max(...condong.map(Math.abs))).toBeLessThanOrEqual(had * 1.01);
    expect(pose(g, m.pusing, true, cfg).condong).toBe(0);
    expect(pose(g, m.pusing / 3, false, cfg).condong).toBe(0);
  });

  it('an undo of a turn turns back the way it came', () => {
    const { g } = main([LUAS], [[lawan, 0], [{ jenis: 'undo' }, 500]]);
    expect(g.sudut).toBeCloseTo(0);
  });
});

describe('dust at the feet', () => {
  it('puffs at the four posts the house lifted from, then fades out', () => {
    const { g } = main([LUAS], [[kanan, 1000]]);
    expect(g.debu[0]!.titik).toEqual(titikKaki(LUAS.mula));
    expect(zarahDebu(g, 1000, j)).toHaveLength(4 * j.debu_per_kaki);
    expect(zarahDebu(g, 1000 + j.debu_ms, j)).toHaveLength(0);
    const z = zarahDebu(g, 1000 + j.debu_ms / 2, j);
    expect(z.every((d) => d.a > 0 && d.a < 1)).toBe(true);
  });

  it('keeps only a few bursts when moves come fast', () => {
    const langkah: [Perintah, number][] = Array.from({ length: 5 }, (_, i) => [i % 2 ? bawah : kanan, i * 10]);
    expect(main([LUAS], langkah).g.debu.length).toBeLessThanOrEqual(6);
  });
});

describe('restart and level change', () => {
  it('a restart snaps the house home and clears motion', () => {
    const { a, g } = main([LUAS], [[kanan, 0], [jam, 50], [{ jenis: 'mulaSemula' }, 60]]);
    expect(g).toEqual(mulaGerakan(a.keadaan));
  });
});

describe('win (PRD §4.4: bearers gather, lanterns rise, leaf confetti)', () => {
  const { a, g } = main([DEKAT, LUAS], [[kanan, 0], [kanan, 1000]]);
  const mula = 1000 + m.gerak;

  it('starts once the winning move has landed', () => {
    expect(a.skrin).toBe('menang');
    expect(g.menang).toBe(mula);
  });

  it('sets the house down, then the bearers step out to gather round it', () => {
    expect(pose(g, mula, true, cfg)).toMatchObject({ angkat: 1, kumpul: 0 });
    expect(pose(g, mula + j.turun_ms, true, cfg).angkat).toBeCloseTo(0);
    const akhir = pose(g, mula + j.turun_ms + j.kumpul_ms, true, cfg);
    expect(akhir.kumpul).toBeCloseTo(1);
    expect(akhir.langkah).toBeNull();
    expect(pose(g, mula + j.turun_ms * 0.5 + j.kumpul_ms / 2, true, cfg).langkah).not.toBeNull();
  });

  it('releases lanterns after the house is down and they leave the screen', () => {
    expect(zarahLampion(g, mula + j.turun_ms / 2, j)).toHaveLength(0);
    const naik = zarahLampion(g, mula + j.turun_ms + j.lampion_ms / 2, j);
    expect(naik.length).toBeGreaterThan(0);
    expect(naik.every((z) => z.y < g.pusat.y)).toBe(true);
    expect(zarahLampion(g, mula + j.turun_ms + j.lampion_ms * 2, j)).toHaveLength(0);
  });

  it('drops at most the configured leaves, inside the canvas width, then none', () => {
    const daun = zarahDaun(g, mula + j.daun_ms / 2, j);
    expect(daun.length).toBeGreaterThan(0);
    expect(daun.length).toBeLessThanOrEqual(j.daun);
    expect(daun.every((z) => z.x > -0.1 && z.x < 1.1 && z.warna < j.daun_warna.length)).toBe(true);
    expect(zarahDaun(g, mula + j.daun_ms * 2, j)).toHaveLength(0);
  });

  it('with reduced motion shows the end state at once', () => {
    expect(pose(g, mula, false, cfg)).toMatchObject({ angkat: 0, kumpul: 1, langkah: null, condong: 0 });
  });

  it('the next level starts with fresh motion', () => {
    const b = jalankan(a, { jenis: 'sahkan' }, 5000);
    expect(kemasGerakan(g, a, b, { jenis: 'sahkan' }, 5000, cfg)).toEqual(mulaGerakan(b.keadaan));
  });

  it('the same level chosen again from the level select starts with the house carried, not set down', () => {
    const pilih: Perintah = { jenis: 'pilihLevel' };
    const mainSemula: Perintah = { jenis: 'mainLevel', indeks: 0 };
    const b = jalankan(a, pilih, 5000);
    const g1 = kemasGerakan(g, a, b, pilih, 5000, cfg);
    const c = jalankan(b, mainSemula, 6000);
    const g2 = kemasGerakan(g1, b, c, mainSemula, 6000, cfg);
    expect(c.skrin).toBe('main');
    expect(c.keadaan.level.id).toBe(a.keadaan.level.id);
    expect(g2.menang).toBeNull();
    expect(pose(g2, 7000, true, cfg)).toMatchObject({ angkat: 1, kumpul: 0 });
  });
});

describe('buffalo slide (v1.1.0)', () => {
  it('pairs each buffalo with the neighbouring tile it moved to, for a push and for its undo', async () => {
    const { pasanganKerbau } = await import('../../src/render/gerakan');
    expect(pasanganKerbau([{ x: 5, y: 1 }, { x: 2, y: 4 }], [{ x: 2, y: 4 }, { x: 6, y: 1 }])).toEqual([{ dari: { x: 5, y: 1 }, ke: { x: 6, y: 1 } }]);
    expect(pasanganKerbau([{ x: 6, y: 1 }], [{ x: 5, y: 1 }])).toEqual([{ dari: { x: 6, y: 1 }, ke: { x: 5, y: 1 } }]);
    expect(pasanganKerbau([{ x: 1, y: 1 }], [{ x: 1, y: 1 }])).toEqual([]);
  });

  it('draws a pushed buffalo between its tiles during the tween, at its tile after it, and snaps with reduced motion', async () => {
    const { posisiKerbau } = await import('../../src/render/gerakan');
    const g = {
      levelId: 1,
      mulaSemula: 0,
      pusat: { x: 0, y: 0 },
      sudut: 0,
      peralihan: { dari: { x: 0, y: 0 }, sudutDari: 0, mula: 1000, tempoh: 100, pusing: false },
      debu: [],
      menang: null,
      kerbauGerak: [{ dari: { x: 5, y: 1 }, ke: { x: 6, y: 1 } }],
    };
    const tengah = posisiKerbau(g, [{ x: 6, y: 1 }], 1050, true)[0]!;
    expect(tengah.x).toBeGreaterThan(5);
    expect(tengah.x).toBeLessThan(6);
    expect(posisiKerbau(g, [{ x: 6, y: 1 }], 1200, true)).toEqual([{ x: 6, y: 1 }]);
    expect(posisiKerbau(g, [{ x: 6, y: 1 }], 1050, false)).toEqual([{ x: 6, y: 1 }]);
  });
});

describe('buffalo wakes when pushed (v1.2.0)', () => {
  // House horizontal at (0,0); buffalo at (4,0) in front of the right-hand carriers, open ground behind it.
  const KERBAU = level(3, ['S...K...', '........', '......G.', '........'], { x: 4, y: 2, orientasi: 'mendatar' });
  const undo: Perintah = { jenis: 'undo' };

  it('wakes the buffalo a push moved, then lets it doze off after kerbau_jaga_ms', async () => {
    const { jagaKerbau } = await import('../../src/render/gerakan');
    const { a, g } = main([KERBAU], [[kanan, 1000]]);
    expect(a.keadaan.kerbau).toEqual([{ x: 5, y: 0 }]);
    expect(jagaKerbau(g, a.keadaan.kerbau, 1100, j.kerbau_jaga_ms)).toEqual([{ faktor: 1, lalu: 100 }]);
    const mengantuk = jagaKerbau(g, a.keadaan.kerbau, 1000 + j.kerbau_jaga_ms * 0.85, j.kerbau_jaga_ms)[0]!;
    expect(mengantuk.faktor).toBeGreaterThan(0);
    expect(mengantuk.faktor).toBeLessThan(1);
    expect(jagaKerbau(g, a.keadaan.kerbau, 1000 + j.kerbau_jaga_ms, j.kerbau_jaga_ms)).toEqual([null]);
  });

  it('a plain step and an undo of a push wake no buffalo', async () => {
    const { jagaKerbau } = await import('../../src/render/gerakan');
    const langkah = main([KERBAU], [[bawah, 1000]]);
    expect(jagaKerbau(langkah.g, langkah.a.keadaan.kerbau, 1100, j.kerbau_jaga_ms)).toEqual([null]);
    const undur = main([KERBAU], [[kanan, 1000], [undo, 1200]]);
    expect(undur.a.keadaan.kerbau).toEqual([{ x: 4, y: 0 }]);
    expect(jagaKerbau(undur.g, undur.a.keadaan.kerbau, 1300, j.kerbau_jaga_ms)).toEqual([null]);
  });
});
