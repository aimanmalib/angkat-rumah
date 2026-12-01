import { EnjinAudio } from '../audio/enjin';
import { bunyiPeralihan } from '../audio/peristiwa';
import type { ConfigGame } from '../config';
import { KAMUS, t, tf, type Bahasa } from '../i18n';
import { kemasGerakan, mulaGerakan } from '../render/gerakan';
import { saizKanvas, saizPenuh } from '../render/kanvas';
import { lukisKenduri, type Pandang } from '../render/seni/kenduri';
import { lukisPapan, type Pandangan } from '../render/seni/papan';
import { lukisTajuk } from '../render/seni/tajuk';
import type { Level } from '../rules';
import { adeganSkrin, bolehLangkau, jalankan, masaAdegan, mulaAliran, padamTolakan, type Aliran, type Skrin } from './aliran';
import { kunciPetunjukMain, arahSwipe, perintahKekunci, perintahDariData, type Perintah } from './input';
import { isiLapisan, type ButangKad, type Peranti } from './kad';
import { kadJiran, pasangKad, senaraiKad } from './pilih';
import { bacaSimpanan, tulisSimpanan, type Stor } from './simpan';

/** Screens drawn on the full-bleed canvas (cover mode) rather than the letterboxed board. */
const SKRIN_PENUH: ReadonlySet<Skrin> = new Set(['tajuk', 'pilih', 'kenduri', 'tradisi']);
/** Layout class per screen; play screens share the board layout. */
const KELAS_SKRIN: Partial<Record<Skrin, string>> = { tajuk: 'di-tajuk', pilih: 'di-pilih', kenduri: 'di-kenduri', tradisi: 'di-kenduri' };
const SEMAK_LANGKAU_MS = 1000;

/** `localStorage` may throw just by being touched (blocked site data); then the game simply does not save (D14). */
function ambilStor(): Stor | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** DOM glue for the flow: title, level select, HUD, on-screen buttons, overlays, keyboard, swipe, canvas sizing and the frame loop. */
export function mulaPermainan(cfg: ConfigGame, levels: readonly Level[], bahasaMula: Bahasa): void {
  const $ = <T extends HTMLElement>(sel: string): T => {
    const el = document.querySelector<T>(sel);
    if (!el) throw new Error(`tiada ${sel}`);
    return el;
  };
  const kanvas = $<HTMLCanvasElement>('#kanvas');
  const papan = $('#papan');
  const hud = $('#hud');
  const dpad = $('#dpad');
  const aksi = $('#aksi');
  const petunjuk = $('#petunjuk');
  // J4: touch wording for the hints when the main pointer is coarse or the first input is a touch.
  let sentuh = window.matchMedia('(pointer: coarse)').matches;
  const status = $('#status');
  const lapisan = $('#lapisan');
  const pilih = $('#pilih');
  const pentas = $('#pentas');
  const g = kanvas.getContext('2d');
  if (!g) throw new Error('tiada konteks 2d');

  document.documentElement.style.setProperty('--sasaran', `${cfg.sentuhan.sasaran_min_px}px`);
  document.documentElement.style.setProperty('--jarak', `${cfg.sentuhan.jarak_min_px}px`);
  // v1.3.4: in a frame (the itch embed), keep the bottom-right corner clear of the action buttons: itch draws its fullscreen
  // button there, over the restart button, so a click on restart went fullscreen instead. At the top level nothing moves.
  if (window.self !== window.top) {
    document.documentElement.style.setProperty('--sudut-bingkai', `${cfg.sentuhan.sudut_bingkai_px}px`);
  }

  const stor = ambilStor();
  const simpanan = bacaSimpanan(stor);
  let bahasa = simpanan.bahasa ?? bahasaMula;
  let aliran: Aliran = {
    ...mulaAliran(levels, 0, 'tajuk', {
      kemajuan: simpanan,
      kini: Date.now(),
      langkau: cfg.langkau,
      semuaDibuka: cfg.semua_level_dibuka,
      hadBuntu: cfg.penyelesai.had_buntu,
      bahagian: cfg.bahagian,
    }),
    senyap: simpanan.senyap ?? false,
    kurangGerak: simpanan.kurangGerak ?? null,
  };
  const kurangGerakOS = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** Reduced motion in effect: the setting when chosen, otherwise the OS preference. */
  const kurang = (): boolean => aliran.kurangGerak ?? kurangGerakOS.matches;
  /** Fullscreen state for the settings card; `null` where the browser has no fullscreen API (iPhone Safari). */
  const skrinPenuh = (): boolean | null => (document.fullscreenEnabled ? document.fullscreenElement !== null : null);
  const peranti = (): Peranti => ({ skrinPenuh: skrinPenuh(), kurangGerak: kurang() });
  // Audio (PRD §4.5): created inside the first gesture; its state is mirrored on <html> for the e2e check (H7).
  const enjin = new EnjinAudio(cfg.audio);
  enjin.onKeadaan = (k) => {
    document.documentElement.dataset.audio = k;
  };
  enjin.onSuasana = (burung, cengkerik) => {
    document.documentElement.dataset.suasana = `${burung.toFixed(2)},${cengkerik.toFixed(2)}`;
  };
  enjin.setSenyap(aliran.senyap);
  enjin.setMasaHari(masaAdegan(aliran.skrin, aliran.keadaan.level.masa_hari, cfg.seni));
  const pandangan: Pandangan = { sorotPusing: false, gerakan: mulaGerakan(aliran.keadaan) };
  let jelma = { skala: 1, x: 0, y: 0 };
  /** Height of the feast card over the scene, in CSS px, measured when it is shown and kept for the tradition card. */
  let tutupKad = 0;
  let pemasaTolak = 0;

  function simpan(): void {
    tulisSimpanan(stor, {
      versi: 1,
      selesai: aliran.kemajuan.selesai,
      dilangkau: aliran.kemajuan.dilangkau,
      bahasa,
      senyap: aliran.senyap,
      ...(aliran.kurangGerak === null ? {} : { kurangGerak: aliran.kurangGerak }),
    });
  }

  // Labels: every word comes from i18n, so a language switch simply relabels everything.
  function pasangLabel(): void {
    document.documentElement.lang = bahasa;
    document.title = t(bahasa, 'app.tajuk');
    kanvas.setAttribute('aria-label', t(bahasa, 'app.kanvas_label'));
    $('#tajuk-nama').textContent = t(bahasa, 'app.tajuk');
    $('#tajuk-kamus').textContent = t(bahasa, 'app.kamus');
    $('#b-main').textContent = t(bahasa, 'tajuk.main');
    $('#tajuk-bahasa').setAttribute('aria-label', t(bahasa, 'tajuk.bahasa'));
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-bahasa]')) {
      const kod = b.dataset.bahasa as Bahasa;
      b.textContent = t(bahasa, `bahasa.${kod}`);
      b.setAttribute('aria-label', t(bahasa, `bahasa.${kod}_nama`));
      b.setAttribute('aria-pressed', String(kod === bahasa));
    }
    kemasBunyi();
    $('#b-jeda').textContent = t(bahasa, 'ikon.jeda');
    $('#b-jeda').setAttribute('aria-label', t(bahasa, 'butang.jeda'));
    $('#b-langkau').textContent = t(bahasa, 'butang.langkau');
    $('#pilih-tajuk').textContent = t(bahasa, 'pilih.tajuk');
    $('#b-kembali').textContent = t(bahasa, 'pilih.kembali');
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-kunci]')) {
      const k = b.dataset.kunci!;
      b.textContent = t(bahasa, `ikon.${k}`);
      b.setAttribute('aria-label', t(bahasa, `butang.${k}`));
      b.title = t(bahasa, `butang.${k}`);
    }
  }

  function kemasBunyi(): void {
    const b = $('#b-bunyi');
    b.textContent = t(bahasa, aliran.senyap ? 'tajuk.bunyi_mati' : 'tajuk.bunyi_hidup');
    b.setAttribute('aria-pressed', String(!aliran.senyap));
  }

  function kemasSkrin(): void {
    const kelas = KELAS_SKRIN[aliran.skrin];
    for (const k of new Set(Object.values(KELAS_SKRIN))) pentas.classList.toggle(k, k === kelas);
    // Win: the low card would sit over the hint line, so the hint steps aside (layout kept, nothing jumps).
    pentas.classList.toggle('di-menang', aliran.skrin === 'menang');
    hud.hidden = kelas !== undefined;
    aksi.hidden = kelas !== undefined;
    pilih.hidden = aliran.skrin !== 'pilih';
    if (aliran.skrin === 'pilih') {
      const semasa = pasangKad($('#pilih-kad'), senaraiKad(aliran, bahasa), hantar);
      semasa?.focus({ preventScroll: true });
      // v1.3.0: 26 cards scroll inside the select; bring the current one into view without moving the page. v1.3.2: start from
      // the top, so a select reopened after a late level does not keep its old scroll and hide its title and Back button.
      pilih.scrollTop = 0;
      semasa?.scrollIntoView({ block: 'nearest' });
    }
  }

  function kemasLangkau(): void {
    $('#b-langkau').hidden = !(aliran.skrin === 'main' && bolehLangkau(aliran, Date.now()));
  }

  /** The on-screen part of the cover-scaled scene in base pixels, with the strip the feast card hides at the bottom. */
  function pandangKenduri(): Pandang {
    const { skala, x, y } = jelma;
    const dpr = kanvas.width / Math.max(1, kanvas.clientWidth || kanvas.width);
    return { x: -x / skala, y: -y / skala, lebar: kanvas.width / skala, tinggi: kanvas.height / skala, tutup: (tutupKad * dpr) / skala };
  }

  /** Measures how much of the board the feast card covers so the scene can keep its mats above it (PRD §4.4). */
  function ukurTutup(): void {
    if (lapisan.hidden || lapisan.className !== 'bawah') return;
    const kad = $('#lapisan-kad').getBoundingClientRect();
    tutupKad = Math.max(0, papan.getBoundingClientRect().bottom - kad.top);
  }

  function lukis(masa = performance.now()): void {
    g!.setTransform(jelma.skala, 0, 0, jelma.skala, jelma.x, jelma.y);
    const gerak = !kurang();
    const adegan = adeganSkrin(aliran.skrin);
    if (adegan === 'tajuk') lukisTajuk(g!, cfg, masa, gerak);
    else if (adegan === 'kenduri') lukisKenduri(g!, cfg, masa, gerak, pandangKenduri());
    else lukisPapan(g!, cfg, aliran, pandangan, masa, gerak);
  }

  // One frame loop for sway, ripples and walking; with reduced motion the scene is still and drawn only on change.
  function bingkai(masa: number): void {
    if (!kurang() && !document.hidden) lukis(masa);
    requestAnimationFrame(bingkai);
  }

  function saiz(): void {
    const r = papan.getBoundingClientRect();
    const kotak = { lebar: r.width, tinggi: r.height };
    const dpr = Math.max(1, Math.min(cfg.kanvas.dpr_maks, window.devicePixelRatio || 1));
    jelma = SKRIN_PENUH.has(aliran.skrin) ? saizPenuh(kanvas, cfg, kotak, dpr) : { skala: saizKanvas(kanvas, cfg, kotak, dpr), x: 0, y: 0 };
    ukurTutup();
    lukis();
  }

  function butangLapisan([kunci, p, ditekan]: ButangKad): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'butang';
    b.textContent = t(bahasa, kunci);
    if (ditekan !== undefined) b.setAttribute('aria-pressed', String(ditekan));
    b.addEventListener('click', () => hantar(p));
    return b;
  }

  function pautan(nama: string, url: string): HTMLLIElement {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = nama;
    li.append(a);
    return li;
  }

  /** Rebuilds the overlay card when the screen changes; the settings card is rebuilt on every change (its toggles show state) keeping focus. */
  function kemasLapisan(sebelum: Skrin): void {
    const isi = isiLapisan(aliran, bahasa, cfg.tradisi, Date.now(), peranti());
    lapisan.hidden = !isi;
    if (!isi || (aliran.skrin === sebelum && aliran.skrin !== 'tetapan')) return;
    lapisan.className = isi.kelas;
    lapisan.style.setProperty('--tunda', kurang() ? '0ms' : `${cfg.juice.kad_menang_ms}ms`);
    $('#lapisan-tajuk').textContent = isi.tajuk;
    $('#lapisan-teks').textContent = isi.teks;
    $('#lapisan-teks').hidden = !isi.teks;
    const sumber = $('#lapisan-sumber');
    sumber.replaceChildren(...isi.sumber.map(({ nama, url }) => pautan(nama, url)));
    sumber.hidden = isi.sumber.length === 0;
    const kotak = $('#lapisan-butang');
    const lama = [...kotak.querySelectorAll('button')];
    const fokus = aliran.skrin === sebelum ? Math.max(0, lama.findIndex((b) => b === document.activeElement)) : 0;
    kotak.replaceChildren(...isi.butang.map(butangLapisan));
    kotak.querySelectorAll('button')[fokus]?.focus();
    ukurTutup();
  }

  function kemasHud(): void {
    const { level, langkah } = aliran.keadaan;
    $('#hud-nama').textContent = `${tf(bahasa, 'level.nombor', { n: level.id })} · ${t(bahasa, level.nama_kunci)}`;
    $('#hud-langkah').textContent = tf(bahasa, 'hud.langkah', { langkah, par: level.par });
    const kunci = kunciPetunjukMain(level.id, aliran.buntu, sentuh, (k) => KAMUS[bahasa][k] !== undefined);
    petunjuk.textContent = kunci ? t(bahasa, kunci) : '';
    petunjuk.classList.toggle('buntu', aliran.buntu);
    kemasLangkau();
  }

  function hantar(p: Perintah): void {
    if (p.jenis === 'skrinPenuh') {
      enjin.main('butang');
      void (document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.())?.catch(() => {});
      return;
    }
    if (p.jenis === 'bahasa') {
      if (p.bahasa === bahasa) return;
      enjin.main('butang');
      bahasa = p.bahasa;
      pasangLabel();
      kemasHud();
      kemasLapisan(aliran.skrin);
      simpan();
      return;
    }
    const sebelum = aliran;
    aliran = jalankan(aliran, p, Date.now());
    enjin.setSenyap(aliran.senyap);
    enjin.setMasaHari(masaAdegan(aliran.skrin, aliran.keadaan.level.masa_hari, cfg.seni));
    for (const bunyi of bunyiPeralihan(sebelum, aliran, p)) enjin.main(bunyi);
    pandangan.gerakan = kemasGerakan(pandangan.gerakan, sebelum, aliran, p, performance.now(), cfg);
    if (aliran.tolakan && aliran.tolakan !== sebelum.tolakan) {
      status.textContent = t(bahasa, 'status.tolak');
      window.clearTimeout(pemasaTolak);
      pemasaTolak = window.setTimeout(() => {
        aliran = padamTolakan(aliran);
        lukis();
      }, cfg.masa_ms.tolak);
    }
    if (aliran.senyap !== sebelum.senyap) status.textContent = t(bahasa, aliran.senyap ? 'status.senyap' : 'status.bunyi');
    if (aliran.buntu && !sebelum.buntu) status.textContent = t(bahasa, sentuh ? 'petunjuk.buntu.sentuh' : 'petunjuk.buntu');
    else if (!aliran.buntu && sebelum.buntu) status.textContent = '';
    if (aliran.kemajuan !== sebelum.kemajuan || aliran.senyap !== sebelum.senyap || aliran.kurangGerak !== sebelum.kurangGerak) simpan();
    if (aliran.skrin === 'main' && sebelum.skrin !== 'main') kanvas.focus({ preventScroll: true });
    if (aliran.skrin !== sebelum.skrin) kemasSkrin();
    if (KELAS_SKRIN[aliran.skrin] !== KELAS_SKRIN[sebelum.skrin]) saiz();
    kemasBunyi();
    kemasHud();
    kemasLapisan(sebelum.skrin);
    lukis();
  }

  // Keyboard. Enter/Space on a focused button is left to the button itself so it is not applied twice.
  // Every key press and pointer press is a gesture that may create or resume the AudioContext (WebKit, PRD §4.5).
  window.addEventListener('keydown', () => enjin.buka());
  window.addEventListener('pointerdown', () => enjin.buka(), { passive: true });
  // v1.3.2 review: for touch, the HTML spec counts the release (pointerup, touchend), not the press, as user activation, and
  // iOS Safari may refuse to start audio on pointerdown; the release and the click open it as well (buka is idempotent).
  for (const ev of ['pointerup', 'touchend', 'click'] as const) window.addEventListener(ev, () => enjin.buka(), { passive: true });
  // A voter who opens the next entry in another tab should not keep hearing this one: audio pauses while the page is hidden.
  document.addEventListener('visibilitychange', () => enjin.setLatar(document.hidden));
  window.addEventListener('keydown', (e) => {
    const p = perintahKekunci(e);
    if (!p) return;
    // v1.3.0: in the level select the arrow keys move between the 26 cards instead of moving the house.
    if (aliran.skrin === 'pilih' && p.jenis === 'gerak' && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const kad = [...pilih.querySelectorAll<HTMLButtonElement>('.kad-level')];
      const semasa = Math.max(0, kad.indexOf(document.activeElement as HTMLButtonElement));
      const kotak = kad.map((b) => {
        const r = b.getBoundingClientRect();
        return { x: r.left, y: r.top, lebar: r.width, tinggi: r.height };
      });
      const sasaran = kad[kadJiran(kotak, semasa, p.arah)];
      sasaran?.focus({ preventScroll: true });
      sasaran?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (p.jenis === 'sahkan' && e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    if (e.repeat && p.jenis !== 'gerak') return;
    hantar(p);
  });

  // On-screen buttons.
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-perintah]')) {
    const p = perintahDariData(b.dataset.perintah!);
    if (p) b.addEventListener('click', () => hantar(p));
  }
  // Rotation preview while a rotate button is highlighted (PRD §4.2).
  for (const b of document.querySelectorAll<HTMLButtonElement>('.pusing')) {
    const sorot = (v: boolean) => () => {
      pandangan.sorotPusing = v;
      lukis();
    };
    for (const ev of ['pointerenter', 'focus']) b.addEventListener(ev, sorot(true));
    for (const ev of ['pointerleave', 'blur']) b.addEventListener(ev, sorot(false));
  }

  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-bahasa]')) {
    b.addEventListener('click', () => hantar({ jenis: 'bahasa', bahasa: b.dataset.bahasa as Bahasa }));
  }

  // D-pad appears once touch is used, or when a mouse presses the board (PRD §3.3); keyboard-only players never see it.
  // v1.3.3: no longer on mere mouse movement or menu clicks, so a desktop player in the 960 × 540 itch frame keeps the large
  // board (789 × 444 instead of 632 × 355) while playing with the keyboard; `tanpa-dpad` narrows the side columns.
  const tunjukDpad = (): void => {
    dpad.hidden = false;
    pentas.classList.remove('tanpa-dpad');
    saiz();
  };
  if (window.matchMedia('(pointer: coarse)').matches) dpad.hidden = false;
  pentas.classList.toggle('tanpa-dpad', dpad.hidden === true);
  let adaInput = false;
  const inputPertama = (e: Event): void => {
    if (adaInput) return;
    adaInput = true;
    if (e instanceof PointerEvent && e.pointerType === 'touch' && !sentuh) {
      sentuh = true;
      if (aliran.skrin === 'main') kemasHud();
    }
  };
  window.addEventListener('pointerdown', inputPertama, { passive: true, capture: true });
  window.addEventListener('keydown', inputPertama, { passive: true, capture: true });
  // v1.3.5: a mouse press counts only on the board of a level being played. The title, level select and feast scenes are
  // drawn on the same canvas, and a click there (an itch voter giving the frame focus before Play) brought the pad, and
  // the smaller board, for the whole session.
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (!dpad.hidden) return;
      if (e.pointerType !== 'mouse' || (aliran.skrin === 'main' && papan.contains(e.target as Node))) tunjukDpad();
    },
    { passive: true },
  );

  // Swipe on the board moves the house.
  let mulaSentuh: { x: number; y: number; id: number } | null = null;
  kanvas.addEventListener('pointerdown', (e) => {
    mulaSentuh = { x: e.clientX, y: e.clientY, id: e.pointerId };
    kanvas.setPointerCapture?.(e.pointerId);
  });
  kanvas.addEventListener('pointerup', (e) => {
    if (!mulaSentuh || mulaSentuh.id !== e.pointerId) return;
    const arah = arahSwipe(e.clientX - mulaSentuh.x, e.clientY - mulaSentuh.y, cfg.sentuhan.swipe_min_px);
    mulaSentuh = null;
    if (arah) hantar({ jenis: 'gerak', arah });
  });
  kanvas.addEventListener('pointercancel', () => {
    mulaSentuh = null;
  });

  kanvas.tabIndex = 0;
  new ResizeObserver(saiz).observe(papan);
  kurangGerakOS.addEventListener('change', () => lukis());
  // Fullscreen can change outside the game (Esc, system UI); the settings toggle must show the real state.
  document.addEventListener('fullscreenchange', () => kemasLapisan(aliran.skrin));
  // The skip (D7) is offered by time as well as by restarts, so it is re-checked every second during play.
  window.setInterval(kemasLangkau, SEMAK_LANGKAU_MS);
  pasangLabel();
  kemasSkrin();
  kemasHud();
  saiz();
  requestAnimationFrame(bingkai);
}
