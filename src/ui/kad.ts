import type { ConfigTradisi } from '../config';
import { t, tf, type Bahasa } from '../i18n';
import { akhirBahagian, bolehLangkau, type Aliran } from './aliran';
import type { Perintah } from './input';

/**
 * Content of the overlay card for each screen that has one (pause, win, feast, tradition). Pure: no DOM, so the
 * tradition card's three sources and repository link (PRD D17) are unit tested.
 */
export interface Pautan {
  nama: string;
  url: string;
}

/** Label key, command and, for a toggle, whether it is currently on (`aria-pressed`). */
export type ButangKad = [string, Perintah] | [string, Perintah, boolean];

export interface IsiKad {
  /** Extra class on the overlay: `bawah` keeps the scene visible, `tradisi` lays the long text out, `tetapan` stacks toggles. */
  kelas: '' | 'bawah' | 'menang' | 'tradisi' | 'tetapan';
  tajuk: string;
  teks: string;
  sumber: Pautan[];
  /** Buttons in order; the first one gets focus. */
  butang: ButangKad[];
}

/** What the settings card needs from the device: fullscreen state (`null` = the browser cannot, e.g. iPhone) and effective reduced motion. */
export interface Peranti {
  skrinPenuh: boolean | null;
  kurangGerak: boolean;
}

const SAHKAN: Perintah = { jenis: 'sahkan' };
const MULA_SEMULA: Perintah = { jenis: 'mulaSemula' };
const PILIH: Perintah = { jenis: 'pilihLevel' };
const PERANTI_LALAI: Peranti = { skrinPenuh: null, kurangGerak: false };

/** Settings (PRD §3.2): sound, fullscreen when the browser allows it, language, reduced motion, back to the pause menu. */
function isiTetapan(a: Aliran, bahasa: Bahasa, peranti: Peranti): IsiKad {
  const butang: ButangKad[] = [[a.senyap ? 'tetapan.bunyi_mati' : 'tetapan.bunyi_hidup', { jenis: 'senyap' }, !a.senyap]];
  if (peranti.skrinPenuh !== null) butang.push(['tetapan.skrin_penuh', { jenis: 'skrinPenuh' }, peranti.skrinPenuh]);
  for (const kod of ['en', 'ms'] as const) butang.push([`bahasa.${kod}_nama`, { jenis: 'bahasa', bahasa: kod }, kod === bahasa]);
  butang.push(['tetapan.gerak_kurang', { jenis: 'kurangGerak', nilai: !peranti.kurangGerak }, peranti.kurangGerak]);
  butang.push(['tetapan.kembali', { jenis: 'jeda' }]);
  return { kelas: 'tetapan', tajuk: t(bahasa, 'tetapan.tajuk'), teks: '', sumber: [], butang };
}

export function isiLapisan(a: Aliran, bahasa: Bahasa, tradisi: ConfigTradisi, kini: number, peranti: Peranti = PERANTI_LALAI): IsiKad | null {
  const { keadaan, skrin } = a;
  switch (skrin) {
    case 'jeda': {
      const butang: ButangKad[] = [['jeda.sambung', SAHKAN], ['jeda.mula_semula', MULA_SEMULA]];
      if (bolehLangkau(a, kini)) butang.push(['butang.langkau', { jenis: 'langkau' }]);
      butang.push(['jeda.pilih', PILIH], ['jeda.tetapan', { jenis: 'tetapan' }]);
      return { kelas: '', tajuk: t(bahasa, 'jeda.tajuk'), teks: '', sumber: [], butang };
    }
    case 'tetapan':
      return isiTetapan(a, bahasa, peranti);
    case 'menang':
      return {
        kelas: 'menang',
        tajuk: t(bahasa, 'menang.tajuk'),
        // v1.3.3: finishing at par earns a star, shown here and on the level's card.
        teks: tf(bahasa, keadaan.langkah <= keadaan.level.par ? 'menang.teks_par' : 'menang.teks', { langkah: keadaan.langkah, par: keadaan.level.par }),
        sumber: [],
        // v1.3.0: the last level of a part leads to the feast, and the button says so.
        butang: [[akhirBahagian(a, a.indeks) ? 'menang.kenduri' : 'menang.seterusnya', SAHKAN], ['menang.ulang', MULA_SEMULA], ['menang.pilih', PILIH]],
      };
    case 'kenduri':
      return { kelas: 'bawah', tajuk: t(bahasa, 'kenduri.tajuk'), teks: t(bahasa, 'kenduri.teks'), sumber: [], butang: [['kenduri.seterusnya', SAHKAN]] };
    case 'tradisi':
      return {
        kelas: 'tradisi',
        tajuk: t(bahasa, 'tradisi.tajuk'),
        teks: ['tradisi.perlis', 'tradisi.bugis', 'tradisi.bayanihan'].map((k) => t(bahasa, k)).join('\n\n'),
        sumber: [...tradisi.sumber.map(({ nama, url }) => ({ nama, url })), { nama: t(bahasa, 'tradisi.repo'), url: tradisi.repo }],
        butang: [['tradisi.tutup', SAHKAN]],
      };
    default:
      return null;
  }
}
