import type { ConfigTradisi } from '../config';
import { t, tf, type Bahasa } from '../i18n';
import { bolehLangkau, type Aliran } from './aliran';
import type { Perintah } from './input';

/**
 * Content of the overlay card for each screen that has one (pause, win, feast, tradition). Pure: no DOM, so the
 * tradition card's three sources and repository link (PRD D17) are unit tested.
 */
export interface Pautan {
  nama: string;
  url: string;
}

export interface IsiKad {
  /** Extra class on the overlay: `bawah` keeps the scene visible, `tradisi` lays the long text out for reading. */
  kelas: '' | 'bawah' | 'tradisi';
  tajuk: string;
  teks: string;
  sumber: Pautan[];
  /** Label key and command for each button, in order; the first one gets focus. */
  butang: [string, Perintah][];
}

const SAHKAN: Perintah = { jenis: 'sahkan' };
const MULA_SEMULA: Perintah = { jenis: 'mulaSemula' };
const PILIH: Perintah = { jenis: 'pilihLevel' };

export function isiLapisan(a: Aliran, bahasa: Bahasa, tradisi: ConfigTradisi, kini: number): IsiKad | null {
  const { keadaan, skrin } = a;
  switch (skrin) {
    case 'jeda': {
      const butang: [string, Perintah][] = [['jeda.sambung', SAHKAN], ['jeda.mula_semula', MULA_SEMULA]];
      if (bolehLangkau(a, kini)) butang.push(['butang.langkau', { jenis: 'langkau' }]);
      butang.push(['jeda.pilih', PILIH]);
      return { kelas: '', tajuk: t(bahasa, 'jeda.tajuk'), teks: '', sumber: [], butang };
    }
    case 'menang':
      return {
        kelas: '',
        tajuk: t(bahasa, 'menang.tajuk'),
        teks: tf(bahasa, 'menang.teks', { langkah: keadaan.langkah, par: keadaan.level.par }),
        sumber: [],
        butang: [['menang.seterusnya', SAHKAN], ['menang.ulang', MULA_SEMULA], ['menang.pilih', PILIH]],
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
