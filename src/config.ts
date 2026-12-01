/** Shape of public/config/game.json. Code reads these values; it never stores them. */
export interface Palet {
  tanah: string;
  sawah: string;
  air: string;
  kayu: string;
  atap: string;
  pagar: string;
  daun: string;
  batu_alas: string;
  baju: string;
  langit: string;
}

/** Art direction values (PRD §4.4) for `src/render/seni/`; colours that do not change with the time of day. */
export interface Isyarat {
  pratonton: string;
  salah: string;
  bayang: string;
  malam: string;
  lampu: string;
  garis: string;
  ayam: string;
  jengger: string;
  /** Sleeping buffalo hide and horns (v1.1.0). */
  kerbau: string;
  tanduk: string;
}

export const KUNCI_ISYARAT: readonly (keyof Isyarat)[] = ['pratonton', 'salah', 'bayang', 'malam', 'lampu', 'garis', 'ayam', 'jengger', 'kerbau', 'tanduk'];

export interface ConfigSeni {
  /** Time of day (0 morning .. 1 dusk) of the title screen. */
  masa_hari_tajuk: number;
  /** Time of day of the feast scene after the last level (1 = dusk, lamps lit). */
  masa_hari_kenduri: number;
  /** How far the house is drawn above its footprint, in tiles. */
  angkat_rumah: number;
  /** How far tall objects stand up over the tile above, in tiles (PRD §4.4: 0.6). */
  tinggi_objek: number;
  pengusung_tajuk: number;
  riak_ms: number;
  goyang_ms: number;
  isyarat: Isyarat;
  kulit: string[];
  rambut: string[];
  baju: string[];
}

/** One cited source on the tradition card (PRD D17: three of them, plus the repository link). */
export interface SumberTradisi {
  id: string;
  nama: string;
  url: string;
}

export interface ConfigTradisi {
  repo: string;
  sumber: SumberTradisi[];
}

/**
 * v1.3.6 (D-63): the browser build's page and its link-preview card. vite.config.ts writes them into index.html at build time
 * (og:url, og:image); the game never fetches either, and the build gate allows exactly these two URLs besides `tradisi`.
 */
export interface ConfigLaman {
  url: string;
  imej_sosial: { url: string; lebar: number; tinggi: number };
  /** The page's theme-color (browser bar on phones), the page background `--latar`. */
  warna_tema: string;
}

/** Only `https://` links; the build gate allows exactly these URLs in `dist/` (D18 otherwise forbids any). */
const URL_HTTPS = /^https:\/\/[^\s"'<>]+$/;

/** Sound effects the game triggers (PRD §4.5); each maps to one or more files in `audio.laluan`. */
export const NAMA_SFX = ['langkah', 'pusing', 'tolak', 'pagar', 'kibar', 'kompang', 'butang', 'undo', 'kenduri'] as const;
export type NamaSfx = (typeof NAMA_SFX)[number];

/** The generated pentatonic loop (PRD §4.5): tempo, length in bars, seed and scale. */
export interface ConfigMuzik {
  tempo_bpm: number;
  bar: number;
  rentak_setiap_bar: number;
  /** Longest loop the PRD allows, in seconds (20). */
  gelung_maks_saat: number;
  benih: number;
  /** Semitone offsets of the scale within one octave, e.g. [0, 2, 4, 7, 9]. */
  skala: number[];
  asas_hz: number;
}

/** Kampung ambience (v1.3.1): two generated loops, birds by morning and crickets by dusk, mixed by the scene's time of day. */
export interface ConfigSuasana {
  volum: number;
  /** Loop length in seconds. */
  saat: number;
  benih: number;
  /** Birds at full volume up to this time of day, crickets at full volume from `senja_dari`; a cross-fade between. */
  pagi_hingga: number;
  senja_dari: number;
  /** Time constant of the fade when the scene changes, in seconds. */
  pudar_saat: number;
  burung: { jeda_min: number; jeda_maks: number; hz_min: number; hz_maks: number; merbuk_hz: number; merbuk_jeda: number };
  cengkerik: { bilangan: number; hz: number; rentak_saat: number; denyut: number; denyut_saat: number };
}

export interface ConfigAudio {
  /** Folder of the sound files, relative to the page (no network beyond the bundle, D18). */
  laluan: string;
  volum_sfx: number;
  volum_muzik: number;
  sfx: Record<NamaSfx, string[]>;
  /** Offsets (ms) of the three kompang hits on a win. */
  kompang_ketuk_ms: number[];
  muzik: ConfigMuzik;
  suasana: ConfigSuasana;
  /** v1.3.7: the Audio Session type the engine asks for before its first AudioContext, where the browser has the API
   *  (Safari). iOS puts Web Audio in an "ambient" session that the ring/silent switch mutes; "playback" plays like a video.
   *  "auto" leaves the browser's choice. */
  sesi: SesiAudio;
}

export const SESI_AUDIO = ['auto', 'ambient', 'playback'] as const;
export type SesiAudio = (typeof SESI_AUDIO)[number];

export interface ConfigGame {
  versi: number;
  /** `dpr_maks`: backing-store pixel ratio cap (P6, D-35): a 3× phone draws at 2×, 2.25× fewer pixels per frame. */
  kanvas: { lebar: number; tinggi: number; petak: number; dpr_maks: number };
  grid: { lajur_maks: number; baris_maks: number; tapak: { panjang: number; lebar: number } };
  /** `had_buntu` (v1.2.0): state budget of the in-game dead-end check after a push; a dead end is only reported when
   *  the search proves it within this many states. v1.2.1: 100,000, above every shipped level's whole state space. */
  penyelesai: { had_keadaan: number; had_buntu: number };
  langkau: { saat: number; mula_semula: number };
  /** true (v1.2.0): every level can be started from the level select; Play still goes to the first unfinished level.
   *  false: levels open one after another (PRD D7). */
  semua_level_dibuka: boolean;
  /** v1.3.0: the levels come in parts, one house each (levels 1 to 10, then 11 to 26). `dari` = id of a part's first level;
   *  the feast follows the last level of every part, and the level select heads each part with its name. */
  bahagian: BahagianLevel[];
  masa_ms: { gerak: number; pusing: number; goyang_darjah: number; tolak: number };
  juice: ConfigJuice;
  lantai_alpha: number;
  lampu_mulai: number;
  /** `sudut_bingkai_px` (v1.3.4): space kept below the action buttons when the game runs in a frame, in the wide-frame
   *  layout (v1.3.5). itch draws its fullscreen button (30 × 30, 8 px in) over the embed's bottom-right corner, where the
   *  restart button sat; 0 = none, at most twice `sasaran_min_px`. */
  sentuhan: { swipe_min_px: number; sasaran_min_px: number; jarak_min_px: number; sudut_bingkai_px: number };
  had_dist_bait: number;
  palet: { pagi: Palet; senja: Palet };
  seni: ConfigSeni;
  tradisi: ConfigTradisi;
  laman: ConfigLaman;
  audio: ConfigAudio;
}

/** One part of the game (v1.3.0): a house carried from its first level to its feast. */
export interface BahagianLevel {
  dari: number;
  nama_kunci: string;
}

/** Parts start at level 1 and their first levels rise; names are i18n keys. */
function semakBahagian(b: unknown): string[] {
  if (!Array.isArray(b) || b.length === 0) return ['bahagian mesti senarai bukan kosong'];
  const salah: string[] = [];
  b.forEach((x: Partial<BahagianLevel> | null, i) => {
    const ok = x && typeof x === 'object' && Number.isInteger(x.dari) && typeof x.nama_kunci === 'string' && x.nama_kunci.length > 0;
    if (!ok) salah.push(`bahagian[${i}] perlu dari (integer) dan nama_kunci`);
    else if (i === 0 ? x.dari !== 1 : x.dari! <= (b[i - 1] as BahagianLevel).dari) salah.push(`bahagian[${i}].dari mesti 1 dahulu, kemudian menaik`);
  });
  return salah;
}

/** Motion polish (PRD §4.4): dust at the feet, the win (house set down, bearers gather, lanterns rise, leaf confetti). */
export interface ConfigJuice {
  debu_per_kaki: number;
  debu_ms: number;
  /** How far a dust puff drifts, in tiles. */
  debu_jarak: number;
  turun_ms: number;
  kumpul_ms: number;
  /** How far the bearers step out from their poles when they gather, in tiles. */
  kumpul_jarak: number;
  /** The win card fades in after this delay so the set-down is seen first (0 with reduced motion). */
  kad_menang_ms: number;
  lampion: number;
  lampion_ms: number;
  daun: number;
  daun_ms: number;
  daun_warna: string[];
  /** How long a pushed buffalo stays awake (eyes open, a snort of breath) before it dozes off again (v1.2.0). */
  kerbau_jaga_ms: number;
}

const KUNCI_JUICE = [
  'debu_per_kaki', 'debu_ms', 'debu_jarak', 'turun_ms', 'kumpul_ms', 'kumpul_jarak', 'kad_menang_ms', 'lampion', 'lampion_ms', 'daun', 'daun_ms',
  'kerbau_jaga_ms',
] as const;

export const KUNCI_PALET: readonly (keyof Palet)[] = [
  'tanah', 'sawah', 'air', 'kayu', 'atap', 'pagar', 'daun', 'batu_alas', 'baju', 'langit',
];

const HEX = /^#[0-9a-f]{6}$/i;

function nomborPositif(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

function hex(v: unknown): boolean {
  return typeof v === 'string' && HEX.test(v);
}

function semakSeni(s: Partial<ConfigSeni> | undefined): string[] {
  if (!s || typeof s !== 'object') return ['seni tiada'];
  const salah: string[] = [];
  for (const k of ['masa_hari_tajuk', 'masa_hari_kenduri'] as const) {
    const masa = s[k];
    if (typeof masa !== 'number' || masa < 0 || masa > 1) salah.push(`seni.${k} 0..1`);
  }
  for (const k of ['angkat_rumah', 'tinggi_objek', 'pengusung_tajuk', 'riak_ms', 'goyang_ms'] as const) {
    if (!nomborPositif(s[k])) salah.push(`seni.${k} tidak sah`);
  }
  for (const k of KUNCI_ISYARAT) if (!hex(s.isyarat?.[k])) salah.push(`seni.isyarat.${k} bukan #rrggbb`);
  for (const k of ['kulit', 'rambut', 'baju'] as const) {
    const senarai = s[k];
    if (!Array.isArray(senarai) || senarai.length === 0 || !senarai.every(hex)) salah.push(`seni.${k} mesti senarai #rrggbb`);
  }
  return salah;
}

function semakJuice(j: Partial<ConfigJuice> | undefined): string[] {
  if (!j || typeof j !== 'object') return ['juice tiada'];
  const salah: string[] = KUNCI_JUICE.filter((k) => !nomborPositif(j[k])).map((k) => `juice.${k} tidak sah`);
  if (!Array.isArray(j.daun_warna) || j.daun_warna.length === 0 || !j.daun_warna.every(hex)) salah.push('juice.daun_warna mesti senarai #rrggbb');
  return salah;
}

function semakTradisi(t: Partial<ConfigTradisi> | undefined): string[] {
  if (!t || typeof t !== 'object') return ['tradisi tiada'];
  const salah: string[] = [];
  if (typeof t.repo !== 'string' || !URL_HTTPS.test(t.repo)) salah.push('tradisi.repo bukan URL https');
  if (!Array.isArray(t.sumber) || t.sumber.length < 3) salah.push('tradisi.sumber mesti 3 sumber (D17)');
  for (const [i, s] of (Array.isArray(t.sumber) ? t.sumber : []).entries()) {
    const ok = s && typeof s === 'object' && typeof s.id === 'string' && s.id && typeof s.nama === 'string' && s.nama.trim();
    if (!ok || typeof s.url !== 'string' || !URL_HTTPS.test(s.url)) salah.push(`tradisi.sumber[${i}] perlu id, nama dan URL https`);
  }
  return salah;
}

function semakLaman(l: Partial<ConfigLaman> | undefined): string[] {
  if (!l || typeof l !== 'object') return ['laman tiada'];
  const salah: string[] = [];
  if (typeof l.url !== 'string' || !URL_HTTPS.test(l.url)) salah.push('laman.url bukan URL https');
  const i = l.imej_sosial;
  if (!i || typeof i.url !== 'string' || !URL_HTTPS.test(i.url) || !nomborPositif(i.lebar) || !nomborPositif(i.tinggi)) {
    salah.push('laman.imej_sosial perlu URL https, lebar dan tinggi');
  }
  if (typeof l.warna_tema !== 'string' || !HEX.test(l.warna_tema)) salah.push('laman.warna_tema bukan #rrggbb');
  return salah;
}

/** A sound file name: inside `laluan`, never a path or URL. */
const NAMA_FAIL = /^[\w-]+\.[a-z0-9]+$/;

function pecahan(v: unknown): v is number {
  return typeof v === 'number' && v >= 0 && v <= 1;
}

/** Loop length in seconds for a music config. */
export function tempohGelung(m: ConfigMuzik): number {
  return (m.bar * m.rentak_setiap_bar * 60) / m.tempo_bpm;
}

function semakMuzik(m: Partial<ConfigMuzik> | undefined): string[] {
  if (!m || typeof m !== 'object') return ['audio.muzik tiada'];
  const salah: string[] = [];
  for (const k of ['tempo_bpm', 'bar', 'rentak_setiap_bar', 'gelung_maks_saat', 'asas_hz'] as const) {
    if (!nomborPositif(m[k])) salah.push(`audio.muzik.${k} tidak sah`);
  }
  if (typeof m.benih !== 'number' || !Number.isInteger(m.benih)) salah.push('audio.muzik.benih mesti integer');
  if (!Array.isArray(m.skala) || m.skala.length === 0 || !m.skala.every((s) => Number.isInteger(s) && s >= 0 && s < 12)) {
    salah.push('audio.muzik.skala mesti senarai semitone 0..11');
  }
  if (salah.length === 0 && tempohGelung(m as ConfigMuzik) > m.gelung_maks_saat!) salah.push('audio.muzik gelung melebihi gelung_maks_saat');
  return salah;
}

function semakSuasana(x: Partial<ConfigSuasana> | undefined): string[] {
  if (!x || typeof x !== 'object') return ['audio.suasana tiada'];
  const salah: string[] = [];
  if (!pecahan(x.volum)) salah.push('audio.suasana.volum 0..1');
  if (!nomborPositif(x.saat) || x.saat > 30) salah.push('audio.suasana.saat 0..30');
  if (!nomborPositif(x.pudar_saat) || x.pudar_saat > 5) salah.push('audio.suasana.pudar_saat 0..5');
  if (typeof x.benih !== 'number' || !Number.isInteger(x.benih)) salah.push('audio.suasana.benih mesti integer');
  if (!pecahan(x.pagi_hingga) || !pecahan(x.senja_dari) || x.pagi_hingga! >= x.senja_dari!) salah.push('audio.suasana pagi_hingga < senja_dari, 0..1');
  const b = x.burung;
  const burungOk =
    b &&
    (['jeda_min', 'jeda_maks', 'hz_min', 'hz_maks', 'merbuk_hz', 'merbuk_jeda'] as const).every((k) => nomborPositif(b[k])) &&
    b.jeda_min >= 0.3 && b.jeda_min <= b.jeda_maks && b.hz_min <= b.hz_maks && b.hz_maks <= 9000 && b.merbuk_hz <= 2000 && b.merbuk_jeda >= 2;
  if (!burungOk) salah.push('audio.suasana.burung tidak sah');
  const c = x.cengkerik;
  // A pulse must outlast its 4 ms attack (0.55 of `denyut_saat`), or its envelope never closes and every pulse clicks.
  const cengkerikOk =
    c &&
    (['bilangan', 'hz', 'rentak_saat', 'denyut', 'denyut_saat'] as const).every((k) => nomborPositif(c[k])) &&
    Number.isInteger(c.bilangan) && Number.isInteger(c.denyut) && c.bilangan <= 8 && c.denyut <= 8 && c.hz <= 9000 &&
    c.denyut_saat * 0.55 > 0.004 && c.denyut * c.denyut_saat < c.rentak_saat;
  if (!cengkerikOk) salah.push('audio.suasana.cengkerik tidak sah');
  return salah;
}

function semakAudio(a: Partial<ConfigAudio> | undefined): string[] {
  if (!a || typeof a !== 'object') return ['audio tiada'];
  const salah: string[] = [];
  if (typeof a.laluan !== 'string' || !a.laluan.startsWith('./') || !a.laluan.endsWith('/')) salah.push('audio.laluan mesti ./folder/');
  for (const k of ['volum_sfx', 'volum_muzik'] as const) if (!pecahan(a[k])) salah.push(`audio.${k} 0..1`);
  for (const nama of NAMA_SFX) {
    const fail = a.sfx?.[nama];
    if (!Array.isArray(fail) || fail.length === 0 || !fail.every((f) => typeof f === 'string' && NAMA_FAIL.test(f))) {
      salah.push(`audio.sfx.${nama} mesti senarai nama fail`);
    }
  }
  if (!Array.isArray(a.kompang_ketuk_ms) || a.kompang_ketuk_ms.length === 0 || !a.kompang_ketuk_ms.every((x) => typeof x === 'number' && x >= 0)) {
    salah.push('audio.kompang_ketuk_ms mesti senarai ms');
  }
  if (!(SESI_AUDIO as readonly unknown[]).includes(a.sesi)) salah.push(`audio.sesi mesti ${SESI_AUDIO.join(' | ')}`);
  return [...salah, ...semakMuzik(a.muzik), ...semakSuasana(a.suasana)];
}

/** Returns a list of problems; empty list = valid. Pure, so tests and the loader share it. */
export function semakConfig(d: unknown): string[] {
  const salah: string[] = [];
  const c = d as Partial<ConfigGame> | null;
  if (!c || typeof c !== 'object') return ['config bukan objek'];
  if (c.versi !== 1) salah.push('versi mesti 1');
  if (!c.kanvas || !nomborPositif(c.kanvas.lebar) || !nomborPositif(c.kanvas.tinggi) || !nomborPositif(c.kanvas.petak) || !nomborPositif(c.kanvas.dpr_maks)) {
    salah.push('kanvas tidak sah');
  }
  if (!c.grid || !nomborPositif(c.grid.lajur_maks) || !nomborPositif(c.grid.baris_maks)) salah.push('grid tidak sah');
  if (!c.langkau || !nomborPositif(c.langkau.saat) || !nomborPositif(c.langkau.mula_semula)) salah.push('langkau tidak sah');
  if (typeof c.semua_level_dibuka !== 'boolean') salah.push('semua_level_dibuka mesti true atau false');
  salah.push(...semakBahagian(c.bahagian));
  if (!c.penyelesai || !nomborPositif(c.penyelesai.had_keadaan) || !nomborPositif(c.penyelesai.had_buntu)) salah.push('penyelesai tidak sah');
  if (typeof c.lantai_alpha !== 'number' || c.lantai_alpha <= 0 || c.lantai_alpha > 1) salah.push('lantai_alpha 0..1');
  for (const k of ['gerak', 'pusing', 'goyang_darjah', 'tolak'] as const) {
    if (!c.masa_ms || !nomborPositif(c.masa_ms[k])) salah.push(`masa_ms.${k} tidak sah`);
  }
  salah.push(...semakJuice(c.juice));
  if (
    !c.sentuhan ||
    !nomborPositif(c.sentuhan.swipe_min_px) ||
    !nomborPositif(c.sentuhan.sasaran_min_px) ||
    !nomborPositif(c.sentuhan.jarak_min_px) ||
    typeof c.sentuhan.sudut_bingkai_px !== 'number' ||
    // v1.3.5: at most two buttons tall, so a typo (400) cannot take the board's height in the wide-frame layout.
    !(c.sentuhan.sudut_bingkai_px >= 0 && c.sentuhan.sudut_bingkai_px <= 2 * c.sentuhan.sasaran_min_px)
  ) {
    salah.push('sentuhan tidak sah');
  }
  salah.push(...semakSeni(c.seni), ...semakTradisi(c.tradisi), ...semakLaman(c.laman), ...semakAudio(c.audio));
  for (const waktu of ['pagi', 'senja'] as const) {
    const p = c.palet?.[waktu];
    for (const k of KUNCI_PALET) {
      if (!p || typeof p[k] !== 'string' || !HEX.test(p[k])) salah.push(`palet.${waktu}.${k} bukan #rrggbb`);
    }
  }
  return salah;
}

const URL_CONFIG = './config/game.json';

/** The download `public/awal.js` started before the bundle arrived (D-37); taken once, null when absent or failed. */
async function ambilAwal(url: string): Promise<Response | null> {
  const w = globalThis as { __configAwal?: Promise<Response | null> };
  const awal = url === URL_CONFIG ? w.__configAwal : undefined;
  w.__configAwal = undefined;
  const res = await awal;
  return res?.ok ? res : null;
}

/** Loads the config relative to the page (works under any subfolder), reusing the early download when there is one. */
export async function muatConfig(url = URL_CONFIG): Promise<ConfigGame> {
  const res = (await ambilAwal(url)) ?? (await fetch(url, { cache: 'no-cache' }));
  if (!res.ok) throw new Error(`config ${res.status}`);
  const d: unknown = await res.json();
  const salah = semakConfig(d);
  if (salah.length) throw new Error(`config: ${salah.join('; ')}`);
  return d as ConfigGame;
}
