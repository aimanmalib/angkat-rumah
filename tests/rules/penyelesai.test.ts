import { describe, expect, it } from 'vitest';
import { bfs, buatGrid, jarakKembali, jiran, laporLevel, PILIHAN_LALAI, type Level, type Tapak } from '../../src/rules';

const M = (x: number, y: number): Tapak => ({ x, y, orientasi: 'mendatar' });

/** Corridor: only left and right are possible. */
const LORONG = buatGrid(['#########', '#.......#', '#.......#', '#########']);

describe('jiran', () => {
  it('lists only valid destination footprints', () => {
    const j = jiran(LORONG, M(1, 1), PILIHAN_LALAI);
    expect(j).toEqual([M(2, 1)]);
  });

  it('includes a rotation once (both turns land on the same tiles)', () => {
    const lapang = buatGrid(['......', '......', '......', '......']);
    const j = jiran(lapang, M(1, 1), PILIHAN_LALAI);
    expect(j.filter((t) => t.orientasi === 'menegak')).toEqual([{ x: 2, y: 0, orientasi: 'menegak' }]);
    expect(jiran(lapang, M(1, 1), { ...PILIHAN_LALAI, pusing: false }).every((t) => t.orientasi === 'mendatar')).toBe(true);
  });
});

describe('bfs', () => {
  it('finds the shortest path along a corridor', () => {
    const r = bfs(LORONG, M(1, 1), M(4, 1));
    expect(r.par).toBe(3);
    expect(r.bilanganPar).toBe(1);
    expect(r.terhad).toBe(false);
  });

  it('reports null when the goal is unreachable', () => {
    const g = buatGrid(['#########', '#...#...#', '#...#...#', '#########']);
    // Only x = 1..? fits left of the wall; the right side needs x >= 5, but 5..8 hits the border wall.
    expect(bfs(g, M(1, 1), M(4, 1)).par).toBeNull();
  });

  it('counts distinct shortest paths on open ground', () => {
    // From (0,0) to (1,1): right-then-down or down-then-right.
    const g = buatGrid(['......', '......', '......']);
    const r = bfs(g, M(0, 0), M(1, 1), { ...PILIHAN_LALAI, pusing: false });
    expect(r.par).toBe(2);
    expect(r.bilanganPar).toBe(2);
  });

  it('needs a rotation when the goal is vertical and says so via par', () => {
    const g = buatGrid(['......', '......', '......', '......', '......']);
    expect(bfs(g, M(1, 1), { x: 2, y: 0, orientasi: 'menegak' }).par).toBe(1);
    expect(bfs(g, M(1, 1), { x: 2, y: 0, orientasi: 'menegak' }, { ...PILIHAN_LALAI, pusing: false }).par).toBeNull();
  });

  it('stops at the state budget and flags it', () => {
    const r = bfs(LORONG, M(1, 1), M(4, 1), { ...PILIHAN_LALAI, hadKeadaan: 2 });
    expect(r.terhad).toBe(true);
    expect(r.keadaanDicapai).toBe(2);
  });

  it('respects a switched-off straddle rule', () => {
    // Two fence tiles in the middle of a 4-wide corridor: the floor must pass over them.
    const g = buatGrid(['#....#', '#....#', '#.ff.#', '#....#', '#....#']);
    expect(bfs(g, M(1, 0), M(1, 3)).par).toBe(3);
    const tanpaStraddle = { ...PILIHAN_LALAI, peraturan: { lantaiAtasRendah: false, titi: true } };
    expect(bfs(g, M(1, 0), M(1, 3), tanpaStraddle).par).toBeNull();
  });

  it('respects a switched-off bridge rule', () => {
    const g = buatGrid(['#....#', '#....#', '#====#', '#....#', '#....#']);
    expect(bfs(g, M(1, 0), M(1, 3)).par).toBe(3);
    const tanpaTiti = { ...PILIHAN_LALAI, peraturan: { lantaiAtasRendah: true, titi: false } };
    expect(bfs(g, M(1, 0), M(1, 3), tanpaTiti).par).toBeNull();
  });
});

describe('jarakKembali (PRD §4.6: no punishing dead ends)', () => {
  it('is 0 when every reachable state lies on a par path', () => {
    expect(jarakKembali(LORONG, M(1, 1), M(4, 1))).toBe(0);
  });

  it('measures the longest side branch, rotations included', () => {
    // Corridor from x=1 to x=4 with a 2-deep pocket hanging below columns 1..4 at the start end.
    const g = buatGrid(['#########', '#.......#', '#.......#', '#....####', '#....####', '#########']);
    expect(jarakKembali(g, M(1, 1), M(4, 1), { ...PILIHAN_LALAI, pusing: false })).toBe(2);
    // With rotation the house can turn inside the pocket and shuffle left: one step further from the par path.
    expect(jarakKembali(g, M(1, 1), M(4, 1))).toBe(3);
  });

  it('is infinite when the goal cannot be reached', () => {
    const g = buatGrid(['#########', '#...#...#', '#...#...#', '#########']);
    expect(jarakKembali(g, M(1, 1), M(4, 1))).toBe(Number.POSITIVE_INFINITY);
  });
});

describe('laporLevel', () => {
  const level: Level = {
    id: 7,
    nama_kunci: 'x',
    baris: ['#....#', '#S...#', '#....#', '#.ff.#', '#G...#', '#....#'],
    mula: M(1, 1),
    sasaran: M(1, 4),
    par: 0,
    konsep: 'straddle',
    masa_hari: 0,
  };

  it('reports par, valid start directions and the rule gates', () => {
    const r = laporLevel(level);
    expect(r.par).toBe(3);
    expect(r.arahSahMula).toEqual(['atas', 'bawah']);
    expect(r.bolehTanpa).toEqual({ lantaiAtasRendah: false, pusing: true, titi: true, tolak: true });
    expect(r.bilanganKerbau).toBe(0);
    // One tile above the start, or turned vertical beside the fence and shuffled left: two steps back at most.
    expect(r.jarakKembaliMaks).toBe(2);
    expect(r.terhad).toBe(false);
  });
});
