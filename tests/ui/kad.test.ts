import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import en from '../../src/i18n/en.json';
import ms from '../../src/i18n/ms.json';
import type { Level } from '../../src/rules';
import { jalankan, mulaAliran } from '../../src/ui/aliran';
import { isiLapisan } from '../../src/ui/kad';
import { kadJiran, senaraiKad, type KotakKad } from '../../src/ui/pilih';

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
const level = (id: number): Level => ({ id, nama_kunci: 'level.1.nama', baris: ['S.G...', '......', '..#...'], mula: { x: 0, y: 0, orientasi: 'mendatar' }, sasaran: { x: 2, y: 0, orientasi: 'mendatar' }, par: 2, konsep: 'gerak', masa_hari: 0 });
const LEVELS = [level(1), level(2)];
const HAD = { saat: 90, mula_semula: 2 };

describe('overlay cards', () => {
  it('no card on the title, select or play screens', () => {
    for (const skrin of ['tajuk', 'pilih', 'main'] as const) expect(isiLapisan(mulaAliran(LEVELS, 0, skrin), 'en', cfg.tradisi, 0)).toBeNull();
  });

  it('the pause card offers the skip only once D7 allows it', () => {
    const a = mulaAliran(LEVELS, 0, 'jeda', { langkau: HAD });
    expect(isiLapisan(a, 'en', cfg.tradisi, 0)!.butang.map(([k]) => k)).toEqual(['jeda.sambung', 'jeda.mula_semula', 'jeda.pilih', 'jeda.tetapan']);
    expect(isiLapisan(a, 'en', cfg.tradisi, 90_000)!.butang.map(([k]) => k)).toContain('butang.langkau');
  });

  it('the win card reports steps and par', () => {
    const a = jalankan(jalankan(mulaAliran(LEVELS), { jenis: 'gerak', arah: 'kanan' }), { jenis: 'gerak', arah: 'kanan' });
    // Two shifts on a par-2 level: at par, so the card says so with a star (v1.3.3).
    expect(isiLapisan(a, 'en', cfg.tradisi, 0)!.teks).toBe('2 shifts · par 2 · ★ at par');
    // Over par: right, back left, then right twice (4 shifts on the par-2 level).
    const lebih = jalankan(jalankan(jalankan(jalankan(mulaAliran(LEVELS), { jenis: 'gerak', arah: 'kanan' }), { jenis: 'gerak', arah: 'kiri' }), { jenis: 'gerak', arah: 'kanan' }), { jenis: 'gerak', arah: 'kanan' });
    expect(lebih.skrin).toBe('menang');
    expect(isiLapisan(lebih, 'en', cfg.tradisi, 0)!.teks).toBe('4 shifts · par 2');
  });

  it('the win card says the feast comes next on the last level of a part, and "next level" elsewhere (v1.3.0)', () => {
    const kanan = { jenis: 'gerak', arah: 'kanan' } as const;
    const tiga = [level(1), level(2), level(3)];
    const bahagian = [
      { dari: 1, nama_kunci: 'bahagian.1' },
      { dari: 3, nama_kunci: 'bahagian.2' },
    ];
    const butang = (indeks: number): string => {
      const a = jalankan(jalankan(mulaAliran(tiga, indeks, 'main', { bahagian }), kanan), kanan);
      return isiLapisan(a, 'en', cfg.tradisi, 0)!.butang[0]![0];
    };
    expect([0, 1, 2].map(butang)).toEqual(['menang.seterusnya', 'menang.kenduri', 'menang.kenduri']);
  });

  it('the win card is the low, undimmed kind so the win animation stays in view (P6)', () => {
    const a = jalankan(jalankan(mulaAliran(LEVELS), { jenis: 'gerak', arah: 'kanan' }), { jenis: 'gerak', arah: 'kanan' });
    expect(isiLapisan(a, 'en', cfg.tradisi, 0)!.kelas).toBe('menang');
  });

  it('the tradition card lists exactly the configured sources plus the repository link, in both languages (D17)', () => {
    for (const bahasa of ['en', 'ms'] as const) {
      const isi = isiLapisan(mulaAliran(LEVELS, 0, 'tradisi'), bahasa, cfg.tradisi, 0)!;
      expect(isi.kelas).toBe('tradisi');
      expect(isi.sumber.map((s) => s.url)).toEqual([...cfg.tradisi.sumber.map((s) => s.url), cfg.tradisi.repo]);
      expect(isi.teks.split('\n\n')).toHaveLength(3);
      for (const s of isi.sumber) expect(s.url).toMatch(/^https:\/\//);
    }
    expect(cfg.tradisi.sumber).toHaveLength(3);
    expect(cfg.tradisi.sumber.map((s) => s.id)).toEqual(['perlis', 'bugis', 'bayanihan']);
  });

  it('the feast card keeps the scene visible and leads to the tradition card', () => {
    const isi = isiLapisan(mulaAliran(LEVELS, 0, 'kenduri'), 'ms', cfg.tradisi, 0)!;
    expect(isi.kelas).toBe('bawah');
    expect(isi.butang).toEqual([['kenduri.seterusnya', { jenis: 'sahkan' }]]);
  });
});

describe('tradition text (D17)', () => {
  it('never claims "shift house" is Malaysian English and names no other game', () => {
    for (const kamus of [en, ms] as Record<string, string>[]) {
      const teks = Object.entries(kamus).filter(([k]) => k.startsWith('tradisi.') || k.startsWith('kenduri.')).map(([, v]) => v).join(' ');
      expect(teks).not.toMatch(/shift house/i);
      expect(teks).not.toMatch(/Malaysian English|English Malaysia/i);
    }
  });
});

describe('level select cards', () => {
  it('locks every level after the first open one and marks the current card', () => {
    const kad = senaraiKad(mulaAliran(LEVELS, 0, 'pilih'), 'en');
    expect(kad.map((k) => k.status)).toEqual(['belum', 'terkunci']);
    expect(kad.map((k) => k.semasa)).toEqual([true, false]);
    expect(kad[0]!.label).toContain(en['pilih.belum']);
  });

  it('opens every card when all levels are open (v1.2.0), still marking the first as current', () => {
    const kad = senaraiKad(mulaAliran(LEVELS, 0, 'pilih', { semuaDibuka: true }), 'en');
    expect(kad.map((k) => k.status)).toEqual(['belum', 'belum']);
    expect(kad.map((k) => k.semasa)).toEqual([true, false]);
  });

  it('tags the first buffalo level, and only that card (v1.2.1)', () => {
    const kerbau = (id: number, konsep: Level['konsep']): Level => ({ ...LEVELS[0]!, id, nama_kunci: `level.${id}.nama`, konsep });
    const tiga = [LEVELS[0]!, kerbau(2, 'kerbau'), kerbau(3, 'kerbau')];
    const kad = senaraiKad(mulaAliran(tiga, 0, 'pilih', { semuaDibuka: true }), 'en');
    expect(kad.map((k) => k.lencana)).toEqual([null, en['pilih.lencana_kerbau'], null]);
    expect(kad[1]!.label).toContain(en['pilih.lencana_kerbau']);
    expect(senaraiKad(mulaAliran(LEVELS, 0, 'pilih'), 'ms').every((k) => k.lencana === null)).toBe(true);
  });

  it('heads the first card of each part with its name when there is more than one part (v1.3.0)', () => {
    const bahagian = [
      { dari: 1, nama_kunci: 'bahagian.1' },
      { dari: 2, nama_kunci: 'bahagian.2' },
    ];
    const kad = senaraiKad(mulaAliran(LEVELS, 0, 'pilih', { semuaDibuka: true, bahagian }), 'ms');
    expect(kad.map((k) => k.bahagian)).toEqual([ms['bahagian.1'], ms['bahagian.2']]);
    const satu = senaraiKad(mulaAliran(LEVELS, 0, 'pilih', { bahagian: bahagian.slice(0, 1) }), 'en');
    expect(satu.every((k) => k.bahagian === null)).toBe(true);
  });

  it('arrow keys move between cards: left and right in order, up and down to the nearest card in the next row (v1.3.0)', () => {
    // Two rows of four, then a heading gap, then a row of two (like part 1 ending and part 2 starting).
    const kotak: KotakKad[] = [];
    for (let i = 0; i < 4; i++) kotak.push({ x: i * 100, y: 0, lebar: 90, tinggi: 60 });
    for (let i = 0; i < 4; i++) kotak.push({ x: i * 100, y: 70, lebar: 90, tinggi: 60 });
    for (let i = 0; i < 2; i++) kotak.push({ x: i * 100, y: 170, lebar: 90, tinggi: 60 });
    expect(kadJiran(kotak, 0, 'kiri')).toBe(0);
    expect(kadJiran(kotak, 3, 'kanan')).toBe(4);
    expect(kadJiran(kotak, 9, 'kanan')).toBe(9);
    expect(kadJiran(kotak, 1, 'bawah')).toBe(5);
    expect(kadJiran(kotak, 7, 'bawah')).toBe(9);
    expect(kadJiran(kotak, 9, 'atas')).toBe(5);
    expect(kadJiran(kotak, 2, 'atas')).toBe(2);
    expect(kadJiran(kotak, 8, 'bawah')).toBe(8);
  });

  it('shows best steps and skipped state', () => {
    const kad = senaraiKad(mulaAliran(LEVELS, 0, 'pilih', { kemajuan: { selesai: { '1': 3 }, dilangkau: [2] } }), 'ms');
    expect(kad.map((k) => k.status)).toEqual(['selesai', 'dilangkau']);
    expect(kad[0]!.teks).toBe(ms['pilih.selesai'].replace('{langkah}', '3'));
    expect(kad[1]!.semasa).toBe(true);
    // At par (level fixtures have par 2): a star (v1.3.3).
    const par = senaraiKad(mulaAliran(LEVELS, 0, 'pilih', { kemajuan: { selesai: { '1': 2 }, dilangkau: [] } }), 'en');
    expect(par[0]!.teks).toBe(en['pilih.selesai_par'].replace('{langkah}', '2'));
  });
});
