import { t, tf, type Bahasa } from '../i18n';
import type { Aliran } from './aliran';
import type { Perintah } from './input';
import { dibuka, indeksSemasa, sudahDilangkau, sudahSelesai } from './kemajuan';

/** Level select (PRD §3.2): one card per level, opened one after another (D7), or all open (config, v1.2.0). */

export type StatusKad = 'terkunci' | 'belum' | 'selesai' | 'dilangkau';

export interface KadLevel {
  indeks: number;
  id: number;
  nama: string;
  status: StatusKad;
  /** Status line under the name. */
  teks: string;
  /** Accessible label for the whole card. */
  label: string;
  /** The card that Enter would start: the first open, unfinished level. */
  semasa: boolean;
  /** A small tag on the first buffalo level (v1.2.1), so a voter in a hurry finds the second mechanic; null elsewhere. */
  lencana: string | null;
  /** v1.3.0: the name of the part this card opens (a heading above it), when the game has more than one part; else null. */
  bahagian: string | null;
}

/** Pure description of every card, so the select is unit tested without a DOM. */
export function senaraiKad(a: Aliran, bahasa: Bahasa): KadLevel[] {
  const semasa = indeksSemasa(a.kemajuan, a.levels);
  const kerbauPertama = a.levels.findIndex((l) => l.konsep === 'kerbau');
  return a.levels.map((level, indeks) => {
    const nama = t(bahasa, level.nama_kunci);
    let status: StatusKad = 'terkunci';
    let teks = t(bahasa, 'pilih.terkunci');
    if (sudahSelesai(a.kemajuan, level.id)) {
      status = 'selesai';
      // v1.3.3: a star when the best is at par (or below, which the solver rules out), a goal worth replaying a level for.
      const terbaik = a.kemajuan.selesai[String(level.id)]!;
      teks = tf(bahasa, terbaik <= level.par ? 'pilih.selesai_par' : 'pilih.selesai', { langkah: terbaik });
    } else if (sudahDilangkau(a.kemajuan, level.id)) {
      status = 'dilangkau';
      teks = t(bahasa, 'pilih.dilangkau');
    } else if (dibuka(a.kemajuan, a.levels, indeks, a.semuaDibuka)) {
      status = 'belum';
      teks = t(bahasa, 'pilih.belum');
    }
    const lencana = indeks === kerbauPertama ? t(bahasa, 'pilih.lencana_kerbau') : null;
    const label = tf(bahasa, 'pilih.kad_label', { n: level.id, nama, status: teks });
    const awal = a.bahagian.length > 1 ? a.bahagian.find((b) => b.dari === level.id) : undefined;
    const bahagian = awal ? t(bahasa, awal.nama_kunci) : null;
    return { indeks, id: level.id, nama, status, teks, label: lencana ? `${label}. ${lencana}` : label, semasa: indeks === semasa, lencana, bahagian };
  });
}

/** Builds the card buttons into `kotak` (with a heading before the first card of each part) and returns the current card. */
export function pasangKad(kotak: HTMLElement, senarai: KadLevel[], hantar: (p: Perintah) => void): HTMLButtonElement | null {
  let semasa: HTMLButtonElement | null = null;
  const unsur: HTMLElement[] = [];
  for (const kad of senarai) {
    if (kad.bahagian !== null) {
      const h = document.createElement('h3');
      h.className = 'bahagian';
      h.textContent = kad.bahagian;
      unsur.push(h);
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `butang kad-level ${kad.status}${kad.semasa ? ' semasa' : ''}`;
    b.dataset.perintah = `mainLevel:${kad.indeks}`;
    b.disabled = kad.status === 'terkunci';
    b.setAttribute('aria-label', kad.label);
    for (const [kelas, isi] of [['nombor', String(kad.id)], ['nama', kad.nama], ['status', kad.teks], ['lencana', kad.lencana]] as const) {
      if (isi === null) continue;
      const span = document.createElement('span');
      span.className = kelas;
      span.textContent = isi;
      b.append(span);
    }
    b.addEventListener('click', () => hantar({ jenis: 'mainLevel', indeks: kad.indeks }));
    if (kad.semasa) semasa = b;
    unsur.push(b);
  }
  kotak.replaceChildren(...unsur);
  return semasa;
}

/** A card's box on screen (CSS px), for keyboard moves between cards. */
export interface KotakKad {
  x: number;
  y: number;
  lebar: number;
  tinggi: number;
}

/**
 * v1.3.0: the card an arrow key moves to in the level select, or the same index at an edge. Left and right step through the
 * cards in order; up and down go to the nearest row above or below and pick the card whose centre is closest across.
 */
export function kadJiran(kotak: readonly KotakKad[], semasa: number, arah: 'atas' | 'bawah' | 'kiri' | 'kanan'): number {
  if (arah === 'kiri') return Math.max(0, semasa - 1);
  if (arah === 'kanan') return Math.min(kotak.length - 1, semasa + 1);
  const k = kotak[semasa];
  if (!k) return semasa;
  const tengah = (b: KotakKad): number => b.x + b.lebar / 2;
  const atas = arah === 'atas';
  const calon = kotak
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => (atas ? b.y + b.tinggi / 2 < k.y : b.y > k.y + k.tinggi / 2));
  if (!calon.length) return semasa;
  const barisY = atas ? Math.max(...calon.map(({ b }) => b.y)) : Math.min(...calon.map(({ b }) => b.y));
  const sebaris = calon.filter(({ b }) => Math.abs(b.y - barisY) < k.tinggi / 2);
  sebaris.sort((p, q) => Math.abs(tengah(p.b) - tengah(k)) - Math.abs(tengah(q.b) - tengah(k)));
  return sebaris[0]!.i;
}
