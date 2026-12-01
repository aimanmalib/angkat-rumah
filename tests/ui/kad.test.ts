import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import en from '../../src/i18n/en.json';
import ms from '../../src/i18n/ms.json';
import type { Level } from '../../src/rules';
import { jalankan, mulaAliran } from '../../src/ui/aliran';
import { isiLapisan } from '../../src/ui/kad';
import { senaraiKad } from '../../src/ui/pilih';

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
    expect(isiLapisan(a, 'en', cfg.tradisi, 0)!.teks).toBe('2 shifts · par 2');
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

  it('shows best steps and skipped state', () => {
    const kad = senaraiKad(mulaAliran(LEVELS, 0, 'pilih', { kemajuan: { selesai: { '1': 3 }, dilangkau: [2] } }), 'ms');
    expect(kad.map((k) => k.status)).toEqual(['selesai', 'dilangkau']);
    expect(kad[0]!.teks).toBe(ms['pilih.selesai'].replace('{langkah}', '3'));
    expect(kad[1]!.semasa).toBe(true);
  });
});
