import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ConfigGame } from '../../src/config';
import type { Level } from '../../src/rules';
import { jalankan, mulaAliran } from '../../src/ui/aliran';
import { perintahDariData } from '../../src/ui/input';
import { isiLapisan } from '../../src/ui/kad';
import { bacaSimpanan, bersihkanSimpanan, tulisSimpanan, type Stor } from '../../src/ui/simpan';

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;

function level(id: number): Level {
  return { id, nama_kunci: `level.${id}.nama`, baris: ['S.G...', '......'], mula: { x: 0, y: 0, orientasi: 'mendatar' }, sasaran: { x: 2, y: 0, orientasi: 'mendatar' }, par: 2, konsep: 'gerak', masa_hari: 0 };
}
const LEVELS = [level(1), level(2)];

describe('settings in the flow (PRD §3.2: sound, fullscreen, language, reduced motion)', () => {
  it('opens from the pause menu and returns to it', () => {
    const jeda = jalankan(mulaAliran(LEVELS, 0), { jenis: 'jeda' });
    const tetapan = jalankan(jeda, { jenis: 'tetapan' });
    expect(tetapan.skrin).toBe('tetapan');
    expect(jalankan(tetapan, { jenis: 'jeda' }).skrin).toBe('jeda');
    expect(jalankan(tetapan, { jenis: 'sahkan' }).skrin).toBe('jeda');
    expect(jalankan(tetapan, { jenis: 'gerak', arah: 'kanan' })).toBe(tetapan);
  });

  it('is not reachable from play or the title', () => {
    expect(jalankan(mulaAliran(LEVELS, 0), { jenis: 'tetapan' }).skrin).toBe('main');
    expect(jalankan(mulaAliran(LEVELS, 0, 'tajuk'), { jenis: 'tetapan' }).skrin).toBe('tajuk');
  });

  it('reduced motion is a tri-state kept across levels; the same value changes nothing', () => {
    const a = mulaAliran(LEVELS, 0);
    expect(a.kurangGerak).toBeNull();
    const b = jalankan(a, { jenis: 'kurangGerak', nilai: true });
    expect(b.kurangGerak).toBe(true);
    expect(jalankan(b, { jenis: 'kurangGerak', nilai: true })).toBe(b);
    const menang = jalankan(jalankan(b, { jenis: 'gerak', arah: 'kanan' }), { jenis: 'gerak', arah: 'kanan' });
    expect(menang.skrin).toBe('menang');
    expect(jalankan(menang, { jenis: 'sahkan' }).kurangGerak).toBe(true);
  });

  it('language is a DOM-side command the flow ignores', () => {
    const a = mulaAliran(LEVELS, 0);
    expect(jalankan(a, { jenis: 'bahasa', bahasa: 'ms' })).toBe(a);
    expect(perintahDariData('bahasa:ms')).toEqual({ jenis: 'bahasa', bahasa: 'ms' });
    expect(perintahDariData('bahasa:fr')).toBeNull();
    expect(perintahDariData('tetapan')).toEqual({ jenis: 'tetapan' });
  });
});

describe('settings card', () => {
  const tetapan = jalankan(jalankan(mulaAliran(LEVELS, 0), { jenis: 'jeda' }), { jenis: 'tetapan' });

  it('the pause menu offers settings last', () => {
    const jeda = jalankan(mulaAliran(LEVELS, 0), { jenis: 'jeda' });
    expect(isiLapisan(jeda, 'en', cfg.tradisi, 0)!.butang.at(-1)).toEqual(['jeda.tetapan', { jenis: 'tetapan' }]);
  });

  it('lists sound, both languages, reduced motion and back, with toggle state', () => {
    const isi = isiLapisan(tetapan, 'en', cfg.tradisi, 0, { skrinPenuh: null, kurangGerak: false })!;
    expect(isi.kelas).toBe('tetapan');
    expect(isi.butang).toEqual([
      ['tetapan.bunyi_hidup', { jenis: 'senyap' }, true],
      ['bahasa.en_nama', { jenis: 'bahasa', bahasa: 'en' }, true],
      ['bahasa.ms_nama', { jenis: 'bahasa', bahasa: 'ms' }, false],
      ['tetapan.gerak_kurang', { jenis: 'kurangGerak', nilai: true }, false],
      ['tetapan.kembali', { jenis: 'jeda' }],
    ]);
  });

  it('shows fullscreen only where the browser has it, and reflects mute, language and motion', () => {
    const senyap = jalankan(tetapan, { jenis: 'senyap' });
    const isi = isiLapisan(senyap, 'ms', cfg.tradisi, 0, { skrinPenuh: true, kurangGerak: true })!;
    expect(isi.butang[0]).toEqual(['tetapan.bunyi_mati', { jenis: 'senyap' }, false]);
    expect(isi.butang[1]).toEqual(['tetapan.skrin_penuh', { jenis: 'skrinPenuh' }, true]);
    expect(isi.butang.find(([k]) => k === 'bahasa.ms_nama')![2]).toBe(true);
    expect(isi.butang.find(([k]) => k === 'tetapan.gerak_kurang')).toEqual(['tetapan.gerak_kurang', { jenis: 'kurangGerak', nilai: false }, true]);
  });
});

describe('reduced motion in the save (D14)', () => {
  function storPalsu(): Stor & { data: Record<string, string> } {
    const data: Record<string, string> = {};
    return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
  }

  it('round-trips when chosen and stays absent when following the OS', () => {
    const stor = storPalsu();
    tulisSimpanan(stor, { versi: 1, selesai: {}, dilangkau: [], kurangGerak: false });
    expect(bacaSimpanan(stor).kurangGerak).toBe(false);
    tulisSimpanan(stor, { versi: 1, selesai: {}, dilangkau: [] });
    expect(bacaSimpanan(stor)).not.toHaveProperty('kurangGerak');
    expect(bersihkanSimpanan({ versi: 1, kurangGerak: 'ya' })).not.toHaveProperty('kurangGerak');
  });
});
