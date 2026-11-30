/**
 * Solver CLI (PRD §4.2, §4.7): reports par, number of par solutions, "solvable without X" and the longest way back
 * for every `levels/*.json`, and writes `par` into the files with `--tulis`. `--semak` exits 1 when a file's `par`
 * differs from the computed one (the test suite does the same, this is for the shell).
 *
 *   pnpm levels:par            # = tsx tools/selesai.ts --tulis
 *   pnpm levels:par --semak    # report only, non-zero when par is stale
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { laporLevel, semakLevel, type Level } from '../src/rules';

const AKAR = new URL('..', import.meta.url);
const FOLDER_LEVEL = new URL('levels/', AKAR);
const CONFIG = JSON.parse(readFileSync(new URL('public/config/game.json', AKAR), 'utf8')) as {
  grid: { lajur_maks: number; baris_maks: number };
  penyelesai: { had_keadaan: number };
};

export function senaraiFailLevel(): string[] {
  return readdirSync(FOLDER_LEVEL)
    .filter((f) => /^\d\d-.*\.json$/.test(f))
    .sort();
}

function muat(fail: string): Level {
  const d: unknown = JSON.parse(readFileSync(join(FOLDER_LEVEL.pathname, fail), 'utf8'));
  const salah = semakLevel(d, CONFIG.grid);
  if (salah.length) throw new Error(`${fail}: ${salah.join('; ')}`);
  return d as Level;
}

function ya(b: boolean): string {
  return b ? 'ya' : 'tidak';
}

function main(argv: string[]): number {
  const tulis = argv.includes('--tulis');
  const semak = argv.includes('--semak');
  let lapuk = 0;
  let jumlahPar = 0;
  for (const fail of senaraiFailLevel()) {
    const level = muat(fail);
    const r = laporLevel(level, CONFIG.penyelesai.had_keadaan);
    const jarak = r.bilanganKerbau
      ? 'tidak berkenaan (tolakan kerbau tidak boleh diundur dengan gerak; Undo)'
      : Number.isFinite(r.jarakKembaliMaks)
        ? String(r.jarakKembaliMaks)
        : 'tak terhingga';
    const baris = [
      `par ${r.par ?? 'TIADA'} (fail: ${level.par})`,
      `penyelesaian par ${r.bilanganPar}`,
      `keadaan ${r.keadaanDicapai}${r.terhad ? ' TERHAD' : ''}`,
      `arah sah mula ${r.arahSahMula.join('/') || '-'}`,
      `tanpa lantai-atas-rendah ${ya(r.bolehTanpa.lantaiAtasRendah)}`,
      `tanpa pusing ${ya(r.bolehTanpa.pusing)}`,
      `tanpa titi ${ya(r.bolehTanpa.titi)}`,
      ...(r.bilanganKerbau ? [`kerbau ${r.bilanganKerbau}`, `tanpa tolak ${ya(r.bolehTanpa.tolak)}`] : []),
      `jarak kembali maks ${jarak}`,
    ];
    console.log(`${fail}: ${baris.join(', ')}`);
    if (r.par === null) {
      console.error(`  ${fail}: tidak boleh diselesaikan`);
      lapuk++;
      continue;
    }
    jumlahPar += r.par;
    if (r.par !== level.par) {
      if (tulis) {
        writeFileSync(join(FOLDER_LEVEL.pathname, fail), JSON.stringify({ ...level, par: r.par }, null, 2) + '\n');
        console.log(`  par ditulis: ${level.par} -> ${r.par}`);
      } else {
        lapuk++;
      }
    }
  }
  console.log(`jumlah par ${jumlahPar}`);
  if (semak && lapuk) {
    console.error(`${lapuk} level dengan par lapuk atau tidak boleh selesai; jalankan pnpm levels:par`);
    return 1;
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
