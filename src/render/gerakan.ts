import type { ConfigGame, ConfigJuice } from '../config';
import { saizTapak, type Keadaan, type Koordinat, type Tapak } from '../rules';
import type { Aliran } from '../ui/aliran';
import type { Perintah } from '../ui/input';

/**
 * Motion polish (PRD §4.4), pure: no DOM, no canvas. The rules move the house instantly; this module remembers where it was
 * drawn and turns each change into a short tween (move 120 ms ease-out, turn 180 ms with a 3° wobble), dust puffs at the feet,
 * and the win (house set down, bearers gather, lanterns rise, leaves fall). Positions are in tiles from the grid origin.
 * With reduced motion the house snaps, the win shows its end state and nothing is spawned (PRD: no wobble, no particles).
 */

export interface Peralihan {
  dari: Koordinat;
  sudutDari: number;
  mula: number;
  tempoh: number;
  pusing: boolean;
}

/** One dust burst: the four post points the house lifted from, and when. */
export interface Debu {
  titik: Koordinat[];
  mula: number;
}

export interface Gerakan {
  levelId: number;
  mulaSemula: number;
  /** Where the house ends up (footprint centre, tiles) and its drawing angle; angles accumulate ±90° per turn. */
  pusat: Koordinat;
  sudut: number;
  peralihan: Peralihan | null;
  debu: Debu[];
  /** Clock (ms) when the win animation starts (after the last move has landed); null while playing. */
  menang: number | null;
  /** Buffaloes moved by the last move or undo (v1.1.0), each one tile; they slide with the house's tween. */
  kerbauGerak?: readonly { dari: Koordinat; ke: Koordinat }[];
  /** Buffaloes woken by a push (v1.2.0): the tile each one lies on now, and the clock (ms) of the push. */
  kerbauJaga?: readonly { di: Koordinat; mula: number }[];
}

/** A woken buffalo, for drawing: how awake it is (1 = eyes open, falling to 0 as it dozes off) and ms since the push. */
export interface Jaga {
  faktor: number;
  lalu: number;
}

export interface Pose {
  pusat: Koordinat;
  sudut: number;
  /** Extra tilt in radians: the turn wobble. */
  condong: number;
  langkah: 0 | 1 | null;
  /** House height factor 0..1 (1 = carried, 0 = set down at the win). */
  angkat: number;
  /** Bearers stepping out to gather round the set-down house, 0..1. */
  kumpul: number;
}

export interface Zarah {
  x: number;
  y: number;
  /** Size (tiles), opacity 0..1, and a spin angle where the shape has one. */
  r: number;
  a: number;
  putar: number;
  /** Index into a colour list. */
  warna: number;
}

const DEBU_MAKS = 6;
/** Wobble shape during a turn: one swing that dies out; scaled so its peak is exactly the configured angle. */
const goyangBentuk = (u: number): number => Math.sin(u * Math.PI * 2) * (1 - u);
const GOYANG_PUNCAK = Math.max(...Array.from({ length: 1001 }, (_, i) => Math.abs(goyangBentuk(i / 1000))));
const LANGKAH_KUMPUL_MS = 150;

export function sudutAsal(t: Tapak): number {
  return t.orientasi === 'menegak' ? Math.PI / 2 : 0;
}

export function pusatTapak(t: Tapak): Koordinat {
  const { lebar, tinggi } = saizTapak(t.orientasi);
  return { x: t.x + lebar / 2, y: t.y + tinggi / 2 };
}

/** The four outer posts of a footprint in tiles (where the gold stones sit, and where dust rises). */
export function titikKaki(t: Tapak): Koordinat[] {
  const c = pusatTapak(t);
  const [dx, dy] = t.orientasi === 'mendatar' ? [1.78, 0.78] : [0.78, 1.78];
  return [
    { x: c.x - dx, y: c.y - dy },
    { x: c.x + dx, y: c.y - dy },
    { x: c.x - dx, y: c.y + dy },
    { x: c.x + dx, y: c.y + dy },
  ];
}

export function mulaGerakan(k: Keadaan): Gerakan {
  return {
    levelId: k.level.id,
    mulaSemula: k.mulaSemula,
    pusat: pusatTapak(k.tapak),
    sudut: sudutAsal(k.tapak),
    peralihan: null,
    debu: [],
    menang: null,
    kerbauGerak: [],
    kerbauJaga: [],
  };
}

/** Pairs each buffalo that left a tile with the neighbouring tile it went to (a push, or an undo of one). */
export function pasanganKerbau(dahulu: readonly Koordinat[], kini: readonly Koordinat[]): { dari: Koordinat; ke: Koordinat }[] {
  const kunci = (p: Koordinat): string => `${p.x},${p.y}`;
  const lama = new Set(dahulu.map(kunci));
  const baru = new Set(kini.map(kunci));
  const pergi = dahulu.filter((p) => !baru.has(kunci(p)));
  const tiba = kini.filter((p) => !lama.has(kunci(p)));
  const hasil: { dari: Koordinat; ke: Koordinat }[] = [];
  for (const d of pergi) {
    const k = tiba.find((t) => Math.abs(t.x - d.x) + Math.abs(t.y - d.y) === 1);
    if (k) hasil.push({ dari: d, ke: k });
  }
  return hasil;
}

/** Where to draw each buffalo at `kini` (tiles, maybe between two while sliding). `gerak` false = end positions. */
export function posisiKerbau(g: Gerakan, kerbau: readonly Koordinat[], kini: number, gerak: boolean): Koordinat[] {
  const p = g.peralihan;
  const pasangan = g.kerbauGerak ?? [];
  if (!gerak || !p || pasangan.length === 0) return [...kerbau];
  const u = had((kini - p.mula) / p.tempoh);
  if (u >= 1) return [...kerbau];
  const e = lepas(u);
  return kerbau.map((b) => {
    const m = pasangan.find((q) => q.ke.x === b.x && q.ke.y === b.y);
    return m ? { x: m.dari.x + (m.ke.x - m.dari.x) * e, y: m.dari.y + (m.ke.y - m.dari.y) * e } : b;
  });
}

/**
 * Wakes after a move: keeps the wakes still running, drops those of buffaloes that just moved again, and wakes each buffalo
 * a push moved. An undo moves a buffalo back without waking it.
 */
function jagaSelepas(
  lama: readonly { di: Koordinat; mula: number }[],
  pasangan: readonly { dari: Koordinat; ke: Koordinat }[],
  tolak: boolean,
  kini: number,
  ms: number,
): { di: Koordinat; mula: number }[] {
  const pindah = (e: { di: Koordinat }): boolean => pasangan.some((q) => q.dari.x === e.di.x && q.dari.y === e.di.y);
  const kekal = lama.filter((e) => kini - e.mula < ms && !pindah(e));
  return tolak ? [...kekal, ...pasangan.map((q) => ({ di: q.ke, mula: kini }))] : kekal;
}

/** Each buffalo's wake at `kini`, in the order of `kerbau`; null while it sleeps. Awake for 70 % of `ms`, then dozing off. */
export function jagaKerbau(g: Gerakan, kerbau: readonly Koordinat[], kini: number, ms: number): (Jaga | null)[] {
  const jaga = g.kerbauJaga ?? [];
  return kerbau.map((b) => {
    const e = jaga.find((q) => q.di.x === b.x && q.di.y === b.y);
    const lalu = e ? kini - e.mula : -1;
    if (!e || lalu < 0 || lalu >= ms) return null;
    const pudar = ms * 0.7;
    return { faktor: lalu < pudar ? 1 : 1 - (lalu - pudar) / (ms - pudar), lalu };
  });
}

const had = (u: number): number => Math.min(1, Math.max(0, u));
const lepas = (u: number): number => 1 - (1 - u) ** 3;

/** Deterministic 0..1 noise so particles look random but every frame agrees. */
export function hingar(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Turn direction for a change of orientation: the key's direction; an undo turns back the way the last turn came. */
function arahPusing(p: Perintah, g: Gerakan): number {
  if (p.jenis === 'pusing') return p.arah === 'jam' ? 1 : -1;
  const lalu = g.peralihan && g.peralihan.pusing ? Math.sign(g.sudut - g.peralihan.sudutDari) : 1;
  return -lalu || -1;
}

/** Folds one command's effect into the motion state. `kini` is the frame clock (performance.now) in ms. */
export function kemasGerakan(g: Gerakan, sebelum: Aliran, selepas: Aliran, p: Perintah, kini: number, cfg: ConfigGame): Gerakan {
  const k = selepas.keadaan;
  // A new level, a restart, or any start from the level select (the same level again after a win, v1.2.0 red team)
  // begins with fresh motion, so the set-down house of the win never carries over.
  if (k.level.id !== g.levelId || k.mulaSemula !== g.mulaSemula || sebelum.skrin === 'pilih') return mulaGerakan(k);
  let baru = g;
  const a = sebelum.keadaan.tapak;
  const b = k.tapak;
  if (a.x !== b.x || a.y !== b.y || a.orientasi !== b.orientasi) {
    const pusing = a.orientasi !== b.orientasi;
    const kini_ = pose(g, kini, true, cfg);
    const tempoh = pusing ? cfg.masa_ms.pusing : cfg.masa_ms.gerak;
    const debu = [...g.debu.filter((d) => kini - d.mula < cfg.juice.debu_ms), { titik: titikKaki(a), mula: kini }].slice(-DEBU_MAKS);
    const pasangan = sebelum.keadaan.kerbau === k.kerbau ? [] : pasanganKerbau(sebelum.keadaan.kerbau, k.kerbau);
    baru = {
      ...g,
      pusat: pusatTapak(b),
      sudut: g.sudut + (pusing ? (arahPusing(p, g) * Math.PI) / 2 : 0),
      peralihan: { dari: kini_.pusat, sudutDari: kini_.sudut, mula: kini, tempoh, pusing },
      debu,
      kerbauGerak: pasangan,
      kerbauJaga: jagaSelepas(g.kerbauJaga ?? [], pasangan, p.jenis === 'gerak', kini, cfg.juice.kerbau_jaga_ms),
    };
  }
  if (selepas.skrin === 'menang' && sebelum.skrin !== 'menang') {
    const sisa = baru.peralihan ? Math.max(0, baru.peralihan.mula + baru.peralihan.tempoh - kini) : 0;
    baru = { ...baru, menang: kini + sisa };
  }
  return baru;
}

/** Where to draw the house at `kini`. `gerak` false (reduced motion) = the end state, no tween. */
export function pose(g: Gerakan, kini: number, gerak: boolean, cfg: ConfigGame): Pose {
  let pusat = g.pusat;
  let sudut = g.sudut;
  let condong = 0;
  let langkah: 0 | 1 | null = null;
  const p = g.peralihan;
  if (gerak && p) {
    const u = had((kini - p.mula) / p.tempoh);
    if (u < 1) {
      const e = lepas(u);
      pusat = { x: p.dari.x + (g.pusat.x - p.dari.x) * e, y: p.dari.y + (g.pusat.y - p.dari.y) * e };
      sudut = p.sudutDari + (g.sudut - p.sudutDari) * e;
      if (p.pusing) condong = ((cfg.masa_ms.goyang_darjah * Math.PI) / 180) * (goyangBentuk(u) / GOYANG_PUNCAK);
      langkah = u < 0.5 ? 0 : 1;
    }
  }
  let angkat = 1;
  let kumpul = 0;
  if (g.menang !== null) {
    const j = cfg.juice;
    if (!gerak) return { pusat, sudut, condong: 0, langkah: null, angkat: 0, kumpul: 1 };
    const lalu = kini - g.menang;
    angkat = 1 - lepas(had(lalu / j.turun_ms));
    const uk = had((lalu - j.turun_ms * 0.5) / j.kumpul_ms);
    kumpul = lepas(uk);
    if (uk > 0 && uk < 1) langkah = (Math.floor(lalu / LANGKAH_KUMPUL_MS) % 2) as 0 | 1;
  }
  return { pusat, sudut, condong, langkah, angkat, kumpul };
}

/** Dust puffs drifting out from each post and fading. */
export function zarahDebu(g: Gerakan, kini: number, j: ConfigJuice): Zarah[] {
  const out: Zarah[] = [];
  for (const d of g.debu) {
    const u = (kini - d.mula) / j.debu_ms;
    if (u < 0 || u >= 1) continue;
    const e = lepas(u);
    d.titik.forEach((t, i) => {
      for (let n = 0; n < j.debu_per_kaki; n++) {
        const sud = hingar(d.mula + i, n) * Math.PI * 2;
        const jauh = j.debu_jarak * (0.5 + hingar(n, i + d.mula) * 0.5) * e;
        out.push({ x: t.x + Math.cos(sud) * jauh, y: t.y + Math.sin(sud) * jauh * 0.6, r: 0.07 + 0.12 * e, a: 0.6 * (1 - u), putar: 0, warna: 0 });
      }
    });
  }
  return out;
}

/** Lanterns released from the house once it is set down; they rise, drift and fade. */
export function zarahLampion(g: Gerakan, kini: number, j: ConfigJuice): Zarah[] {
  if (g.menang === null) return [];
  const out: Zarah[] = [];
  const mula = g.menang + j.turun_ms;
  for (let i = 0; i < j.lampion; i++) {
    const u = (kini - mula - i * (j.lampion_ms / (j.lampion * 3))) / j.lampion_ms;
    if (u < 0 || u >= 1) continue;
    const sisi = (hingar(i, 7) - 0.5) * 3;
    out.push({
      x: g.pusat.x + sisi + Math.sin(u * Math.PI * 2 + i) * 0.25,
      y: g.pusat.y - 0.3 - lepas(u) * 4.5,
      r: 0.12 + hingar(i, 3) * 0.05,
      a: u < 0.7 ? 1 : (1 - u) / 0.3,
      putar: Math.sin(u * Math.PI * 4 + i) * 0.15,
      warna: i,
    });
  }
  return out;
}

/** Leaf confetti over the whole board, in 0..1 of the canvas; a leaf falls once, with a spin and a sideways flutter. */
export function zarahDaun(g: Gerakan, kini: number, j: ConfigJuice): Zarah[] {
  if (g.menang === null) return [];
  const out: Zarah[] = [];
  for (let i = 0; i < j.daun; i++) {
    const u = (kini - g.menang - hingar(i, 1) * j.daun_ms * 0.4) / j.daun_ms;
    if (u < 0 || u >= 1) continue;
    out.push({
      x: hingar(i, 2) + Math.sin(u * Math.PI * 3 + i) * 0.03,
      y: -0.05 + u * 1.1,
      r: 0.6 + hingar(i, 4) * 0.6,
      a: u > 0.85 ? (1 - u) / 0.15 : 1,
      putar: u * Math.PI * (2 + hingar(i, 5) * 4) + i,
      warna: i % j.daun_warna.length,
    });
  }
  return out;
}
