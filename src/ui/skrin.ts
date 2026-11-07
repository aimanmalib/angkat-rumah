import type { ConfigGame } from '../config';
import { KAMUS, t, tf, type Bahasa } from '../i18n';
import { saizKanvas, saizPenuh } from '../render/kanvas';
import { lukisPapan, type Pandangan } from '../render/seni/papan';
import { lukisTajuk } from '../render/seni/tajuk';
import type { Level } from '../rules';
import { jalankan, mulaAliran, padamTolakan, type Aliran } from './aliran';
import { arahSwipe, perintahKekunci, perintahDariData, type Perintah } from './input';

/** DOM glue for the flow: title, HUD, on-screen buttons, overlays, keyboard, swipe, canvas sizing and the frame loop. */
export function mulaPermainan(cfg: ConfigGame, levels: readonly Level[], bahasaMula: Bahasa): void {
  let bahasa = bahasaMula;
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
  const status = $('#status');
  const lapisan = $('#lapisan');
  const pentas = $('#pentas');
  const g = kanvas.getContext('2d');
  if (!g) throw new Error('tiada konteks 2d');

  document.documentElement.style.setProperty('--sasaran', `${cfg.sentuhan.sasaran_min_px}px`);
  document.documentElement.style.setProperty('--jarak', `${cfg.sentuhan.jarak_min_px}px`);

  let aliran: Aliran = mulaAliran(levels, 0, 'tajuk');
  const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pandangan: Pandangan = { sorotPusing: false };
  let jelma = { skala: 1, x: 0, y: 0 };
  let pemasaTolak = 0;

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
    const diTajuk = aliran.skrin === 'tajuk';
    pentas.classList.toggle('di-tajuk', diTajuk);
    hud.hidden = diTajuk;
    aksi.hidden = diTajuk;
  }

  function lukis(masa = performance.now()): void {
    g!.setTransform(jelma.skala, 0, 0, jelma.skala, jelma.x, jelma.y);
    const gerak = !kurangGerak.matches;
    if (aliran.skrin === 'tajuk') lukisTajuk(g!, cfg, masa, gerak);
    else lukisPapan(g!, cfg, aliran, pandangan, masa, gerak);
  }

  // One frame loop for sway, ripples and walking; with reduced motion the scene is still and drawn only on change.
  function bingkai(masa: number): void {
    if (!kurangGerak.matches && !document.hidden) lukis(masa);
    requestAnimationFrame(bingkai);
  }

  function saiz(): void {
    const r = papan.getBoundingClientRect();
    const kotak = { lebar: r.width, tinggi: r.height };
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    jelma = aliran.skrin === 'tajuk' ? saizPenuh(kanvas, cfg, kotak, dpr) : { skala: saizKanvas(kanvas, cfg, kotak, dpr), x: 0, y: 0 };
    lukis();
  }

  function butangLapisan(kunci: string, p: Perintah): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'butang';
    b.textContent = t(bahasa, kunci);
    b.addEventListener('click', () => hantar(p));
    return b;
  }

  function kemasLapisan(sebelum: Aliran['skrin']): void {
    const { keadaan, skrin } = aliran;
    const nilai = { langkah: keadaan.langkah, par: keadaan.level.par };
    const isi: [string, string, [string, Perintah][]] | null =
      skrin === 'jeda'
        ? ['jeda.tajuk', '', [['jeda.sambung', { jenis: 'sahkan' }], ['jeda.mula_semula', { jenis: 'mulaSemula' }]]]
        : skrin === 'menang'
          ? ['menang.tajuk', tf(bahasa, 'menang.teks', nilai), [['menang.seterusnya', { jenis: 'sahkan' }], ['menang.ulang', { jenis: 'mulaSemula' }]]]
          : skrin === 'habis'
            ? ['habis.tajuk', t(bahasa, 'habis.teks'), [['habis.semula', { jenis: 'sahkan' }]]]
            : null;
    lapisan.hidden = !isi;
    if (!isi || skrin === sebelum) return;
    $('#lapisan-tajuk').textContent = t(bahasa, isi[0]);
    $('#lapisan-teks').textContent = isi[1];
    $('#lapisan-teks').hidden = !isi[1];
    const kotak = $('#lapisan-butang');
    kotak.replaceChildren(...isi[2].map(([k, p]) => butangLapisan(k, p)));
    kotak.querySelector('button')?.focus();
  }

  function kemasHud(): void {
    const { level, langkah } = aliran.keadaan;
    const nama = `${tf(bahasa, 'level.nombor', { n: level.id })} · ${t(bahasa, level.nama_kunci)}`;
    $('#hud-nama').textContent = nama;
    $('#hud-langkah').textContent = tf(bahasa, 'hud.langkah', { langkah, par: level.par });
    const kunciPetunjuk = `petunjuk.l${level.id}`;
    petunjuk.textContent = KAMUS[bahasa][kunciPetunjuk] !== undefined ? t(bahasa, kunciPetunjuk) : '';
  }

  function hantar(p: Perintah): void {
    if (p.jenis === 'skrinPenuh') {
      void (document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.())?.catch(() => {});
      return;
    }
    const sebelum = aliran;
    aliran = jalankan(aliran, p);
    if (aliran.tolakan && aliran.tolakan !== sebelum.tolakan) {
      status.textContent = t(bahasa, 'status.tolak');
      window.clearTimeout(pemasaTolak);
      pemasaTolak = window.setTimeout(() => {
        aliran = padamTolakan(aliran);
        lukis();
      }, cfg.masa_ms.tolak);
    }
    if (aliran.senyap !== sebelum.senyap) status.textContent = t(bahasa, aliran.senyap ? 'status.senyap' : 'status.bunyi');
    if (aliran.skrin === 'main' && sebelum.skrin !== 'main') kanvas.focus({ preventScroll: true });
    if (aliran.skrin !== sebelum.skrin) kemasSkrin();
    if ((aliran.skrin === 'tajuk') !== (sebelum.skrin === 'tajuk')) saiz();
    kemasBunyi();
    kemasHud();
    kemasLapisan(sebelum.skrin);
    lukis();
  }

  // Keyboard. Enter/Space on a focused button is left to the button itself so it is not applied twice.
  window.addEventListener('keydown', (e) => {
    const p = perintahKekunci(e);
    if (!p) return;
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
    b.addEventListener('click', () => {
      bahasa = b.dataset.bahasa as Bahasa;
      pasangLabel();
      kemasHud();
    });
  }

  // D-pad appears once touch or a mouse is used (PRD §3.3); keyboard-only players never see it.
  const tunjukDpad = (): void => {
    dpad.hidden = false;
    saiz();
  };
  if (window.matchMedia('(pointer: coarse)').matches) dpad.hidden = false;
  window.addEventListener('pointerdown', () => dpad.hidden && tunjukDpad(), { passive: true });
  window.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && dpad.hidden && tunjukDpad(), { passive: true });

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
  kurangGerak.addEventListener('change', () => lukis());
  pasangLabel();
  kemasSkrin();
  kemasHud();
  saiz();
  requestAnimationFrame(bingkai);
}
