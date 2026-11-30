import { describe, expect, it } from 'vitest';
import { arahSwipe, kunciPetunjuk, kunciPetunjukMain, perintahDariData, perintahKekunci } from '../../src/ui/input';

describe('perintahKekunci (PRD §3.3)', () => {
  it('maps arrows and WASD to moves', () => {
    expect(perintahKekunci({ key: 'ArrowUp' })).toEqual({ jenis: 'gerak', arah: 'atas' });
    expect(perintahKekunci({ key: 'ArrowLeft' })).toEqual({ jenis: 'gerak', arah: 'kiri' });
    expect(perintahKekunci({ key: 'd' })).toEqual({ jenis: 'gerak', arah: 'kanan' });
    expect(perintahKekunci({ key: 'S' })).toEqual({ jenis: 'gerak', arah: 'bawah' });
  });

  it('maps Q/E rotate, Z undo, R restart, Esc pause, M mute, F fullscreen, Enter/Space confirm', () => {
    expect(perintahKekunci({ key: 'q' })).toEqual({ jenis: 'pusing', arah: 'lawan' });
    expect(perintahKekunci({ key: 'E' })).toEqual({ jenis: 'pusing', arah: 'jam' });
    expect(perintahKekunci({ key: 'z' })?.jenis).toBe('undo');
    expect(perintahKekunci({ key: 'r' })?.jenis).toBe('mulaSemula');
    expect(perintahKekunci({ key: 'Escape' })?.jenis).toBe('jeda');
    expect(perintahKekunci({ key: 'm' })?.jenis).toBe('senyap');
    expect(perintahKekunci({ key: 'f' })?.jenis).toBe('skrinPenuh');
    expect(perintahKekunci({ key: 'Enter' })?.jenis).toBe('sahkan');
    expect(perintahKekunci({ key: ' ' })?.jenis).toBe('sahkan');
  });

  it('never binds Shift (D4: Sticky Keys)', () => {
    expect(perintahKekunci({ key: 'Shift' })).toBeNull();
  });

  it('leaves browser shortcuts alone', () => {
    expect(perintahKekunci({ key: 'r', ctrlKey: true })).toBeNull();
    expect(perintahKekunci({ key: 'f', metaKey: true })).toBeNull();
    expect(perintahKekunci({ key: 'q', altKey: true })).toBeNull();
  });

  it('ignores unbound keys', () => {
    expect(perintahKekunci({ key: 'x' })).toBeNull();
    expect(perintahKekunci({ key: 'Tab' })).toBeNull();
  });
});

describe('arahSwipe (PRD §4.3)', () => {
  it('needs the minimum distance', () => {
    expect(arahSwipe(23, 0, 24)).toBeNull();
    expect(arahSwipe(24, 0, 24)).toBe('kanan');
  });

  it('picks the dominant axis; screen y grows downwards', () => {
    expect(arahSwipe(-40, 10, 24)).toBe('kiri');
    expect(arahSwipe(5, 30, 24)).toBe('bawah');
    expect(arahSwipe(-5, -30, 24)).toBe('atas');
  });

  it('refuses an exact diagonal', () => {
    expect(arahSwipe(30, 30, 24)).toBeNull();
  });
});

describe('perintahDariData', () => {
  it('parses button commands', () => {
    expect(perintahDariData('gerak:atas')).toEqual({ jenis: 'gerak', arah: 'atas' });
    expect(perintahDariData('pusing:lawan')).toEqual({ jenis: 'pusing', arah: 'lawan' });
    expect(perintahDariData('undo')).toEqual({ jenis: 'undo' });
    expect(perintahDariData('jeda')).toEqual({ jenis: 'jeda' });
    expect(perintahDariData('sahkan')).toEqual({ jenis: 'sahkan' });
    expect(perintahDariData('langkau')).toEqual({ jenis: 'langkau' });
    expect(perintahDariData('pilihLevel')).toEqual({ jenis: 'pilihLevel' });
    expect(perintahDariData('mainLevel:7')).toEqual({ jenis: 'mainLevel', indeks: 7 });
  });

  it('rejects malformed values', () => {
    expect(perintahDariData('gerak:serong')).toBeNull();
    expect(perintahDariData('undo:x')).toBeNull();
    expect(perintahDariData('terbang')).toBeNull();
    expect(perintahDariData('mainLevel')).toBeNull();
    expect(perintahDariData('mainLevel:x')).toBeNull();
    expect(perintahDariData('')).toBeNull();
  });
});

describe('kunciPetunjuk (J4: hints follow the device)', () => {
  const kamus = new Set(['petunjuk.l1', 'petunjuk.l1.sentuh', 'petunjuk.l2', 'petunjuk.l4', 'petunjuk.l4.sentuh']);
  const ada = (k: string): boolean => kamus.has(k);
  it('gives the touch wording on touch when the level has one', () => {
    expect(kunciPetunjuk(1, true, ada)).toBe('petunjuk.l1.sentuh');
    expect(kunciPetunjuk(4, true, ada)).toBe('petunjuk.l4.sentuh');
  });
  it('gives the keyboard wording without touch', () => {
    expect(kunciPetunjuk(1, false, ada)).toBe('petunjuk.l1');
    expect(kunciPetunjuk(4, false, ada)).toBe('petunjuk.l4');
  });
  it('falls back to the one wording a level has, and to none', () => {
    expect(kunciPetunjuk(2, true, ada)).toBe('petunjuk.l2');
    expect(kunciPetunjuk(3, true, ada)).toBeNull();
    expect(kunciPetunjuk(3, false, ada)).toBeNull();
  });
});

describe('kunciPetunjukMain (v1.2.0: the dead-end warning replaces the level hint)', () => {
  const ada = (k: string): boolean => ['petunjuk.l7', 'petunjuk.buntu', 'petunjuk.buntu.sentuh'].includes(k);
  it('shows the warning for the device while the way is blocked, the level hint otherwise', () => {
    expect(kunciPetunjukMain(7, true, false, ada)).toBe('petunjuk.buntu');
    expect(kunciPetunjukMain(7, true, true, ada)).toBe('petunjuk.buntu.sentuh');
    expect(kunciPetunjukMain(7, false, true, ada)).toBe('petunjuk.l7');
    expect(kunciPetunjukMain(3, false, false, ada)).toBeNull();
  });
});

