import { NAMA_SFX, tempohGelung, type ConfigAudio, type ConfigMuzik, type ConfigSuasana, type NamaSfx } from '../config';
import { susunGelung, type Not } from './gelung';
import { campurSuasana, susunBurung, susunCengkerik, type BunyiSuasana } from './suasana';
import type { Peristiwa } from './peristiwa';

/**
 * Web Audio playback (PRD §4.5, H7). The context is created inside the first user gesture (`buka`), which is what
 * WebKit requires; sound files are fetched from the bundle only (D18) and decoded once; the music loop is rendered
 * offline from `gelung.ts` and looped as a buffer, so it costs nothing per frame. Mute is a gain of zero on the
 * master bus, so the context keeps running and unmuting is instant.
 */
export type Pemuat = (url: string) => Promise<ArrayBuffer>;

async function muatFetch(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`audio ${res.status}`);
  return res.arrayBuffer();
}

/** Plays one note of the loop into `keluar` (offline or live). `hingar` = white noise for the rebana's dry "tak". */
function mainNot(ctx: BaseAudioContext, keluar: AudioNode, n: Not, hingar: AudioBuffer): void {
  if (n.suara === 'tak') {
    const src = ctx.createBufferSource();
    src.buffer = hingar;
    const jalur = ctx.createBiquadFilter();
    jalur.type = 'bandpass';
    jalur.frequency.value = n.hz;
    jalur.Q.value = 1.4;
    const kuat = ctx.createGain();
    kuat.gain.setValueAtTime(n.kuat * 0.5, n.mula);
    kuat.gain.exponentialRampToValueAtTime(0.001, n.mula + 0.07);
    src.connect(jalur).connect(kuat).connect(keluar);
    src.start(n.mula, (n.mula * 7.3) % 0.8);
    src.stop(n.mula + 0.08);
    return;
  }
  const osc = ctx.createOscillator();
  const kuat = ctx.createGain();
  if (n.suara === 'dum') {
    // The rebana's open stroke: a sine that drops onto its pitch.
    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.hz * 1.8, n.mula);
    osc.frequency.exponentialRampToValueAtTime(n.hz, n.mula + 0.06);
    kuat.gain.setValueAtTime(0, n.mula);
    kuat.gain.linearRampToValueAtTime(n.kuat * 0.55, n.mula + 0.004);
    kuat.gain.exponentialRampToValueAtTime(0.001, n.mula + 0.22);
    osc.connect(kuat).connect(keluar);
    osc.start(n.mula);
    osc.stop(n.mula + 0.25);
    return;
  }
  if (n.suara === 'gong') {
    // A soft gong: the fundamental plus a quieter inharmonic partial, both ringing out.
    osc.type = 'sine';
    osc.frequency.value = n.hz;
    kuat.gain.setValueAtTime(0, n.mula);
    kuat.gain.linearRampToValueAtTime(n.kuat * 0.24, n.mula + 0.03);
    kuat.gain.exponentialRampToValueAtTime(0.001, n.mula + n.tempoh);
    const separa = ctx.createOscillator();
    const kuatSepara = ctx.createGain();
    separa.type = 'sine';
    separa.frequency.value = n.hz * 2.76;
    kuatSepara.gain.setValueAtTime(0, n.mula);
    kuatSepara.gain.linearRampToValueAtTime(n.kuat * 0.05, n.mula + 0.02);
    kuatSepara.gain.exponentialRampToValueAtTime(0.001, n.mula + n.tempoh * 0.4);
    separa.connect(kuatSepara).connect(keluar);
    separa.start(n.mula);
    separa.stop(n.mula + n.tempoh * 0.4 + 0.05);
    osc.connect(kuat).connect(keluar);
    osc.start(n.mula);
    osc.stop(n.mula + n.tempoh + 0.05);
    return;
  }
  const petik = n.suara === 'petik';
  osc.type = petik ? 'triangle' : 'sine';
  osc.frequency.value = n.hz;
  const puncak = n.kuat * (petik ? 0.35 : 0.3);
  const ekor = petik ? Math.min(n.tempoh * 1.6, 0.9) : n.tempoh;
  kuat.gain.setValueAtTime(0, n.mula);
  kuat.gain.linearRampToValueAtTime(puncak, n.mula + (petik ? 0.008 : 0.08));
  kuat.gain.exponentialRampToValueAtTime(0.001, n.mula + ekor);
  osc.connect(kuat).connect(keluar);
  osc.start(n.mula);
  osc.stop(n.mula + ekor + 0.05);
}

/** One second of white noise, the raw breath for the snort. */
export function bufHingar(ctx: BaseAudioContext): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/**
 * The buffalo's snort (v1.2.0), generated in code like the rooster: a burst of breath (noise through a band that sweeps
 * down) over a short low grunt (a sawtooth falling 110 → 70 Hz behind a lowpass). Starts at `t` on `ctx`'s clock.
 */
export function mainDengus(ctx: BaseAudioContext, keluar: AudioNode, t: number, hingar: AudioBuffer): void {
  const ekor = 0.42;
  const nafas = ctx.createBufferSource();
  nafas.buffer = hingar;
  const jalur = ctx.createBiquadFilter();
  jalur.type = 'bandpass';
  jalur.Q.value = 1.2;
  jalur.frequency.setValueAtTime(900, t);
  jalur.frequency.exponentialRampToValueAtTime(380, t + ekor);
  const kuatNafas = ctx.createGain();
  kuatNafas.gain.setValueAtTime(0.0001, t);
  kuatNafas.gain.exponentialRampToValueAtTime(0.9, t + 0.02);
  kuatNafas.gain.exponentialRampToValueAtTime(0.25, t + 0.12);
  kuatNafas.gain.exponentialRampToValueAtTime(0.0001, t + ekor);
  nafas.connect(jalur).connect(kuatNafas).connect(keluar);
  nafas.start(t);
  nafas.stop(t + ekor);
  const dengkur = ctx.createOscillator();
  dengkur.type = 'sawtooth';
  dengkur.frequency.setValueAtTime(110, t);
  dengkur.frequency.exponentialRampToValueAtTime(70, t + 0.3);
  const lembut = ctx.createBiquadFilter();
  lembut.type = 'lowpass';
  lembut.frequency.value = 420;
  const kuatDengkur = ctx.createGain();
  kuatDengkur.gain.setValueAtTime(0.0001, t);
  kuatDengkur.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
  kuatDengkur.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  dengkur.connect(lembut).connect(kuatDengkur).connect(keluar);
  dengkur.start(t);
  dengkur.stop(t + 0.35);
}

/**
 * Overall level of the rendered loop. The v1.2.0 tune (melody, bass, rebana, gong) is trimmed to the loudness the v1.0.1
 * loop was calibrated to: −25.0 LUFS before the music bus, which plays at about −23 LUFS in the game (D-49 J2, D-54).
 */
const ARAS_GELUNG = 0.87;

/** Renders notes offline into one buffer of `tempoh` seconds, through the loop's soft lowpass. */
export async function renderNot(sampleRate: number, tempoh: number, not: readonly Not[]): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(1, Math.ceil(sampleRate * tempoh), sampleRate);
  const warna = ctx.createBiquadFilter();
  warna.type = 'lowpass';
  warna.frequency.value = 2200;
  const aras = ctx.createGain();
  aras.gain.value = ARAS_GELUNG;
  warna.connect(aras).connect(ctx.destination);
  const hingar = bufHingar(ctx);
  for (const n of not) mainNot(ctx, warna, n, hingar);
  return ctx.startRendering();
}

/** Renders the whole loop once; the result is looped seamlessly as a buffer. */
export function renderGelung(sampleRate: number, m: ConfigMuzik): Promise<AudioBuffer> {
  return renderNot(sampleRate, tempohGelung(m), susunGelung(m));
}

/** One ambience call into `keluar` (offline): a sparrow chirp, a dove's coo or a cricket pulse, placed left or right. */
function mainSuasana(ctx: BaseAudioContext, keluar: AudioNode, b: BunyiSuasana): void {
  const t = b.mula;
  const osc = ctx.createOscillator();
  const kuat = ctx.createGain();
  const pan = ctx.createStereoPanner();
  pan.pan.value = b.pan;
  osc.type = 'sine';
  if (b.jenis === 'kicau') {
    // A sparrow's chirp: a quick fall in pitch.
    osc.frequency.setValueAtTime(b.hz * 1.18, t);
    osc.frequency.exponentialRampToValueAtTime(b.hz * 0.82, t + b.tempoh);
    kuat.gain.setValueAtTime(0.0001, t);
    kuat.gain.exponentialRampToValueAtTime(0.1 * b.kuat, t + 0.006);
    kuat.gain.exponentialRampToValueAtTime(0.0001, t + b.tempoh);
  } else if (b.jenis === 'merbuk') {
    // A zebra dove's coo: a soft low note that rolls (a fast flutter in loudness) and sinks a little at the end.
    osc.frequency.setValueAtTime(b.hz, t);
    osc.frequency.exponentialRampToValueAtTime(b.hz * 0.95, t + b.tempoh);
    const getar = ctx.createOscillator();
    const dalam = ctx.createGain();
    getar.frequency.value = 23;
    dalam.gain.value = 0.35;
    const rata = ctx.createGain();
    rata.gain.value = 0.65;
    getar.connect(dalam).connect(rata.gain);
    kuat.gain.setValueAtTime(0.0001, t);
    kuat.gain.exponentialRampToValueAtTime(0.14 * b.kuat, t + 0.04);
    kuat.gain.setValueAtTime(0.14 * b.kuat, t + b.tempoh * 0.6);
    kuat.gain.exponentialRampToValueAtTime(0.0001, t + b.tempoh);
    osc.connect(rata).connect(kuat).connect(pan).connect(keluar);
    getar.start(t);
    getar.stop(t + b.tempoh + 0.02);
    osc.start(t);
    osc.stop(t + b.tempoh + 0.02);
    return;
  }
  osc.connect(kuat).connect(pan).connect(keluar);
  osc.start(t);
  osc.stop(t + b.tempoh + 0.02);
}

/** One cricket (all its pulses, in time order): a single oscillator whose loudness is pulsed, so a field of crickets costs
 *  three nodes per cricket instead of three per pulse (v1.3.1 review: about 800 nodes took 10 to 60 ms to build in WebKit). */
function mainCengkerik(ctx: BaseAudioContext, keluar: AudioNode, denyut: readonly BunyiSuasana[], saat: number): void {
  const pertama = denyut[0];
  if (!pertama) return;
  const osc = ctx.createOscillator();
  const kuat = ctx.createGain();
  const pan = ctx.createStereoPanner();
  osc.type = 'sine';
  osc.frequency.value = pertama.hz;
  pan.pan.value = pertama.pan;
  kuat.gain.setValueAtTime(0, 0);
  for (const b of denyut) {
    kuat.gain.setValueAtTime(0.0001, b.mula);
    kuat.gain.exponentialRampToValueAtTime(0.2 * b.kuat, b.mula + 0.004);
    kuat.gain.exponentialRampToValueAtTime(0.0001, b.mula + b.tempoh);
    kuat.gain.setValueAtTime(0, b.mula + b.tempoh);
  }
  osc.connect(kuat).connect(pan).connect(keluar);
  osc.start(0);
  osc.stop(saat);
}

/** Renders one ambience loop (birds or crickets) once, offline, in stereo. */
export async function renderSuasana(sampleRate: number, s: ConfigSuasana, jenis: 'burung' | 'cengkerik'): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.ceil(s.saat * sampleRate), sampleRate);
  if (jenis === 'burung') for (const b of susunBurung(s)) mainSuasana(ctx, ctx.destination, b);
  else {
    const ikut = new Map<number, BunyiSuasana[]>();
    for (const b of susunCengkerik(s)) ikut.set(b.kumpulan ?? 0, [...(ikut.get(b.kumpulan ?? 0) ?? []), b]);
    for (const denyut of ikut.values()) mainCengkerik(ctx, ctx.destination, denyut, s.saat);
  }
  return ctx.startRendering();
}

export class EnjinAudio {
  private ctx: AudioContext | null = null;
  private induk: GainNode | null = null;
  private busSfx: GainNode | null = null;
  private busMuzik: GainNode | null = null;
  /** Ambience (v1.3.1): one gain per loop under a shared bus, faded by `setMasaHari`. */
  private kuatBurung: GainNode | null = null;
  private kuatCengkerik: GainNode | null = null;
  /** The scene's time of day, set by the caller before the first gesture; NaN until then (both layers silent). */
  private masaHari = Number.NaN;
  private readonly buffer = new Map<string, AudioBuffer>();
  private hingar: AudioBuffer | null = null;
  private senyap = false;
  /** Called with the context state whenever it changes (the DOM layer mirrors it for the e2e check, H7). */
  onKeadaan?: (keadaan: string) => void;
  /** Called with the ambience mix (birds, crickets) whenever the scene's time of day changes (mirrored for the e2e check). */
  onSuasana?: (burung: number, cengkerik: number) => void;

  constructor(
    private readonly cfg: ConfigAudio,
    private readonly pemuat: Pemuat = muatFetch,
  ) {}

  get keadaan(): string {
    return this.ctx?.state ?? 'tiada';
  }

  /** Call from a user gesture: creates the context the first time and resumes it whenever the browser paused it. */
  buka(): void {
    if (!this.ctx) {
      this.mintaSesi();
      try {
        this.ctx = new AudioContext();
      } catch {
        return;
      }
      this.pasang(this.ctx);
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
  }

  /**
   * v1.3.7 (2 Dec 2026): Safari on iOS puts Web Audio in an "ambient" audio session, which the ring/silent switch mutes,
   * so a phone on silent heard nothing while a video on the same phone would play. Where the browser has the Audio
   * Session API (`navigator.audioSession`), ask for the session type in config (`audio.sesi`, "playback" = like a video)
   * before the first AudioContext. Browsers without the API are untouched. Not testable on the build server: its WebKit
   * has no Audio Session API, so only the unit test with a stand-in session checks the order.
   */
  private mintaSesi(): void {
    const sesi = this.cfg.sesi;
    if (sesi === 'auto') return;
    try {
      const n = globalThis.navigator as (Navigator & { audioSession?: { type: string } }) | undefined;
      if (n?.audioSession && n.audioSession.type !== sesi) n.audioSession.type = sesi;
    } catch {
      // A browser that refuses the type keeps its own session; the game still plays.
    }
  }

  private pasang(ctx: AudioContext): void {
    this.induk = ctx.createGain();
    this.induk.gain.value = this.senyap ? 0 : 1;
    this.induk.connect(ctx.destination);
    this.busSfx = ctx.createGain();
    this.busSfx.gain.value = this.cfg.volum_sfx;
    this.busSfx.connect(this.induk);
    this.busMuzik = ctx.createGain();
    this.busMuzik.gain.value = this.cfg.volum_muzik;
    this.busMuzik.connect(this.induk);
    const busSuasana = ctx.createGain();
    busSuasana.gain.value = this.cfg.suasana.volum;
    busSuasana.connect(this.induk);
    const campur = Number.isFinite(this.masaHari) ? campurSuasana(this.cfg.suasana, this.masaHari) : { burung: 0, cengkerik: 0 };
    this.kuatBurung = ctx.createGain();
    this.kuatBurung.gain.value = campur.burung;
    this.kuatBurung.connect(busSuasana);
    this.kuatCengkerik = ctx.createGain();
    this.kuatCengkerik.gain.value = campur.cengkerik;
    this.kuatCengkerik.connect(busSuasana);
    ctx.addEventListener('statechange', () => this.onKeadaan?.(ctx.state));
    this.onKeadaan?.(ctx.state);
    void this.muatSemua(ctx);
    // The ambience is built after the music (its nodes take 5 to 50 ms to create), so the first key press stays light.
    void this.mulaMuzik(ctx).then(() => this.mulaSuasana(ctx));
  }

  private async mulaSuasana(ctx: AudioContext): Promise<void> {
    try {
      for (const [jenis, keluar] of [['burung', this.kuatBurung], ['cengkerik', this.kuatCengkerik]] as const) {
        const buf = await renderSuasana(ctx.sampleRate, this.cfg.suasana, jenis);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(keluar!);
        src.start();
      }
    } catch {
      // No ambience is not an error the player needs to see.
    }
  }

  /** The scene's time of day (0 morning .. 1 dusk): birds fade out and crickets in (time constant `pudar_saat`). */
  setMasaHari(m: number): void {
    if (m === this.masaHari) return;
    this.masaHari = m;
    const campur = campurSuasana(this.cfg.suasana, m);
    this.onSuasana?.(campur.burung, campur.cengkerik);
    if (!this.ctx || !this.kuatBurung || !this.kuatCengkerik) return;
    const pudar = this.cfg.suasana.pudar_saat;
    this.kuatBurung.gain.setTargetAtTime(campur.burung, this.ctx.currentTime, pudar);
    this.kuatCengkerik.gain.setTargetAtTime(campur.cengkerik, this.ctx.currentTime, pudar);
  }

  private async muatSemua(ctx: AudioContext): Promise<void> {
    const fail = new Set(NAMA_SFX.flatMap((n) => this.cfg.sfx[n]));
    await Promise.all(
      [...fail].map(async (f) => {
        try {
          const data = await this.pemuat(this.cfg.laluan + f);
          // decodeAudioData also returns a promise in current browsers; catch it too, or a failed decode logs an unhandled error.
          const buf = await new Promise<AudioBuffer>((res, rej) => {
            const janji = ctx.decodeAudioData(data, res, rej) as Promise<AudioBuffer> | undefined;
            janji?.catch?.(() => undefined);
          });
          this.buffer.set(f, buf);
        } catch {
          // A missing or undecodable file only silences that sound; the game goes on.
        }
      }),
    );
  }

  private async mulaMuzik(ctx: AudioContext): Promise<void> {
    try {
      const buf = await renderGelung(ctx.sampleRate, this.cfg.muzik);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.busMuzik!);
      src.start();
    } catch {
      // No music is not an error the player needs to see.
    }
  }

  /** v1.3.2: the page went to a background tab (true) or came back (false): suspend and resume the whole context. */
  setLatar(tersorok: boolean): void {
    if (!this.ctx) return;
    if (tersorok) void this.ctx.suspend().catch(() => undefined);
    else if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
  }

  /** Master mute (persisted by the caller, D14). */
  setSenyap(v: boolean): void {
    this.senyap = v;
    if (this.ctx && this.induk) this.induk.gain.setTargetAtTime(v ? 0 : 1, this.ctx.currentTime, 0.02);
  }

  /** Plays one sound event now. Unknown or not-yet-loaded sounds are skipped silently. */
  main(p: Peristiwa): void {
    if (!this.ctx || this.senyap) return;
    if (p === 'kokok') this.kokok(this.ctx);
    else if (p === 'dengus') {
      this.hingar ??= bufHingar(this.ctx);
      if (this.busSfx) mainDengus(this.ctx, this.busSfx, this.ctx.currentTime, this.hingar);
    } else if (p === 'kompang') for (const ms of this.cfg.kompang_ketuk_ms) this.mainFail('kompang', this.ctx.currentTime + ms / 1000);
    else this.mainFail(p, this.ctx.currentTime);
  }

  private mainFail(nama: NamaSfx, bila: number): void {
    const senarai = this.cfg.sfx[nama];
    const buf = this.buffer.get(senarai[Math.floor(Math.random() * senarai.length)]!);
    if (!buf || !this.ctx || !this.busSfx) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.busSfx);
    src.start(bila);
  }

  /** The rooster, generated in code (no CC0 crow was found): a two-syllable "ku-kuruyuk" sweep through a bandpass. */
  private kokok(ctx: AudioContext): void {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const warna = ctx.createBiquadFilter();
    const kuat = ctx.createGain();
    osc.type = 'sawtooth';
    warna.type = 'bandpass';
    warna.Q.value = 4;
    const f = osc.frequency;
    f.setValueAtTime(620, t);
    f.exponentialRampToValueAtTime(880, t + 0.1);
    f.setValueAtTime(700, t + 0.16);
    f.exponentialRampToValueAtTime(1150, t + 0.3);
    f.setValueAtTime(1150, t + 0.5);
    f.exponentialRampToValueAtTime(640, t + 0.85);
    warna.frequency.setValueAtTime(900, t);
    warna.frequency.exponentialRampToValueAtTime(1500, t + 0.3);
    warna.frequency.exponentialRampToValueAtTime(800, t + 0.85);
    kuat.gain.setValueAtTime(0.0001, t);
    kuat.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
    kuat.gain.setValueAtTime(0.5, t + 0.12);
    kuat.gain.exponentialRampToValueAtTime(0.08, t + 0.16);
    kuat.gain.exponentialRampToValueAtTime(0.55, t + 0.22);
    kuat.gain.setValueAtTime(0.55, t + 0.55);
    kuat.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    osc.connect(warna).connect(kuat).connect(this.busSfx!);
    osc.start(t);
    osc.stop(t + 0.95);
  }
}
