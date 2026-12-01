import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConfigGame } from '../../src/config';
import { EnjinAudio } from '../../src/audio/enjin';
import { campurSuasana } from '../../src/audio/suasana';

// v1.3.1 review: the pure ambience module was tested, the engine wiring was not (four mutations passed every test). A fake
// Web Audio graph records every connection and every scheduled gain, so the wiring itself is checked: the ambience runs
// under the master gain (mute silences it), loops, starts with the scene's mix, and follows scene changes.

class Param {
  value = 0;
  sasaran: number[] = [];
  setValueAtTime(v: number): this {
    this.value = v;
    return this;
  }
  linearRampToValueAtTime(v: number): this {
    this.value = v;
    return this;
  }
  exponentialRampToValueAtTime(v: number): this {
    this.value = v;
    return this;
  }
  setTargetAtTime(v: number): this {
    this.sasaran.push(v);
    this.value = v;
    return this;
  }
}

class Nod {
  keluar: Nod[] = [];
  connect<T extends Nod>(n: T): T {
    this.keluar.push(n);
    return n;
  }
}
class Gain extends Nod {
  gain = new Param();
}
class Sumber extends Nod {
  buffer: unknown = null;
  loop = false;
  dimulakan = false;
  start(): void {
    this.dimulakan = true;
  }
  stop(): void {}
}
class Osc extends Nod {
  type = 'sine';
  frequency = new Param();
  start(): void {}
  stop(): void {}
}
class Penapis extends Nod {
  type = '';
  frequency = new Param();
  Q = new Param();
}
class Panner extends Nod {
  pan = new Param();
}
class Buf {
  constructor(
    readonly numberOfChannels: number,
    readonly length: number,
    readonly sampleRate: number,
  ) {}
  getChannelData(): Float32Array {
    return new Float32Array(this.length);
  }
}

class KonteksAsas {
  sampleRate = 48000;
  currentTime = 0;
  destination = new Nod();
  nod: Nod[] = [];
  private simpan<T extends Nod>(n: T): T {
    this.nod.push(n);
    return n;
  }
  createGain(): Gain {
    return this.simpan(new Gain());
  }
  createBufferSource(): Sumber {
    return this.simpan(new Sumber());
  }
  createOscillator(): Osc {
    return this.simpan(new Osc());
  }
  createBiquadFilter(): Penapis {
    return this.simpan(new Penapis());
  }
  createStereoPanner(): Panner {
    return this.simpan(new Panner());
  }
  createBuffer(c: number, l: number, r: number): Buf {
    return new Buf(c, l, r);
  }
}

class KonteksPalsu extends KonteksAsas {
  static terakhir: KonteksPalsu | null = null;
  state = 'running';
  constructor() {
    super();
    KonteksPalsu.terakhir = this;
  }
  panggilan: string[] = [];
  resume(): Promise<void> {
    this.panggilan.push('resume');
    this.state = 'running';
    return Promise.resolve();
  }
  suspend(): Promise<void> {
    this.panggilan.push('suspend');
    this.state = 'suspended';
    return Promise.resolve();
  }
  addEventListener(): void {}
  decodeAudioData(_d: ArrayBuffer, _ok: unknown, gagal: (e: Error) => void): void {
    gagal(new Error('palsu'));
  }
}

class LuarTalian extends KonteksAsas {
  constructor(
    readonly ch: number,
    readonly len: number,
    sr: number,
  ) {
    super();
    this.sampleRate = sr;
  }
  startRendering(): Promise<Buf> {
    return Promise.resolve(new Buf(this.ch, this.len, this.sampleRate));
  }
}

const cfg = JSON.parse(readFileSync(new URL('../../public/config/game.json', import.meta.url), 'utf8')) as ConfigGame;
// A bus level no other bus shares, so the ambience bus can be told apart from the effects bus in the fake graph.
cfg.audio.suasana.volum = 0.37;
const S = cfg.audio.suasana;
const tunggu = async (): Promise<void> => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

describe('ambience wiring in the audio engine (v1.3.1)', () => {
  beforeEach(() => {
    vi.stubGlobal('AudioContext', KonteksPalsu);
    vi.stubGlobal('OfflineAudioContext', LuarTalian);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    KonteksPalsu.terakhir = null;
  });

  it('runs under the master gain, loops both layers, starts with the scene mix and follows scene changes', async () => {
    const e = new EnjinAudio(cfg.audio, async () => new ArrayBuffer(0));
    e.setMasaHari(cfg.seni.masa_hari_tajuk);
    expect(KonteksPalsu.terakhir).toBeNull(); // nothing before a gesture
    e.buka();
    await tunggu();
    const ctx = KonteksPalsu.terakhir!;
    const gain = ctx.nod.filter((n): n is Gain => n instanceof Gain);
    const induk = gain.find((g) => g.keluar.includes(ctx.destination))!;
    expect(gain.filter((g) => g.keluar.includes(ctx.destination))).toEqual([induk]); // only the master reaches the speakers
    const bus = gain.find((g) => g.keluar.includes(induk) && g.gain.value === S.volum)!;
    expect(bus).toBeDefined();
    const [burung, cengkerik] = gain.filter((g) => g.keluar.includes(bus));
    expect(burung && cengkerik).toBeTruthy();
    const awal = campurSuasana(S, cfg.seni.masa_hari_tajuk);
    expect(burung!.gain.value).toBeCloseTo(awal.burung, 9);
    expect(cengkerik!.gain.value).toBeCloseTo(awal.cengkerik, 9);
    const sumber = ctx.nod.filter((n): n is Sumber => n instanceof Sumber);
    for (const lapisan of [burung!, cengkerik!]) {
      const s = sumber.filter((x) => x.keluar.includes(lapisan));
      expect(s).toHaveLength(1);
      expect(s[0]!.loop).toBe(true);
      expect(s[0]!.dimulakan).toBe(true);
    }
    // Level 1 (morning): birds up, crickets down; the feast (dusk): the other way round.
    e.setMasaHari(0);
    expect(burung!.gain.sasaran.at(-1)).toBe(1);
    expect(cengkerik!.gain.sasaran.at(-1)).toBe(0);
    e.setMasaHari(1);
    expect(burung!.gain.sasaran.at(-1)).toBeCloseTo(0, 9);
    expect(cengkerik!.gain.sasaran.at(-1)).toBe(1);
    // Mute is the master gain, which the ambience bus feeds.
    e.setSenyap(true);
    expect(induk.gain.sasaran.at(-1)).toBe(0);
  });

  it('pauses all audio while the page is in a background tab and resumes when it comes back (v1.3.2)', async () => {
    const e = new EnjinAudio(cfg.audio, async () => new ArrayBuffer(0));
    e.setLatar(true); // before the first gesture: nothing to pause, nothing created
    expect(KonteksPalsu.terakhir).toBeNull();
    e.buka();
    await tunggu();
    const ctx = KonteksPalsu.terakhir!;
    ctx.panggilan.length = 0;
    e.setLatar(true);
    expect(ctx.panggilan).toEqual(['suspend']);
    e.setLatar(false);
    expect(ctx.panggilan).toEqual(['suspend', 'resume']);
    e.setLatar(false); // already running: no second resume
    expect(ctx.panggilan).toEqual(['suspend', 'resume']);
  });

  it('stays silent and keeps the game going when the offline render fails', async () => {
    vi.stubGlobal(
      'OfflineAudioContext',
      class {
        constructor() {
          throw new Error('tiada');
        }
      },
    );
    const e = new EnjinAudio(cfg.audio, async () => new ArrayBuffer(0));
    e.setMasaHari(0);
    e.buka();
    await tunggu();
    const ctx = KonteksPalsu.terakhir!;
    expect(ctx.nod.filter((n): n is Sumber => n instanceof Sumber && n.loop)).toHaveLength(0);
    expect(() => e.setMasaHari(1)).not.toThrow();
  });
});

describe('audio session on iOS (v1.3.7)', () => {
  // A stand-in for Safari's navigator.audioSession; records the type and whether a context existed when it was set.
  class SesiPalsu {
    private jenis = 'auto';
    ditetapkanSebelumKonteks: boolean | null = null;
    get type(): string {
      return this.jenis;
    }
    set type(v: string) {
      this.ditetapkanSebelumKonteks = KonteksPalsu.terakhir === null;
      this.jenis = v;
    }
  }
  beforeEach(() => {
    vi.stubGlobal('AudioContext', KonteksPalsu);
    vi.stubGlobal('OfflineAudioContext', LuarTalian);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    KonteksPalsu.terakhir = null;
  });

  it('asks for the config session type before the first AudioContext, where the browser has the API', async () => {
    expect(cfg.audio.sesi).toBe('playback');
    const sesi = new SesiPalsu();
    vi.stubGlobal('navigator', { audioSession: sesi });
    const e = new EnjinAudio(cfg.audio, async () => new ArrayBuffer(0));
    e.buka();
    await tunggu();
    expect(sesi.type).toBe('playback');
    expect(sesi.ditetapkanSebelumKonteks).toBe(true);
    expect(KonteksPalsu.terakhir).not.toBeNull();
  });

  it('creates the context as before in a browser without the API, and leaves the session alone on "auto"', async () => {
    vi.stubGlobal('navigator', {});
    const e = new EnjinAudio(cfg.audio, async () => new ArrayBuffer(0));
    expect(() => e.buka()).not.toThrow();
    await tunggu();
    expect(KonteksPalsu.terakhir).not.toBeNull();
    KonteksPalsu.terakhir = null;
    const sesi = new SesiPalsu();
    vi.stubGlobal('navigator', { audioSession: sesi });
    const auto = new EnjinAudio({ ...cfg.audio, sesi: 'auto' }, async () => new ArrayBuffer(0));
    auto.buka();
    await tunggu();
    expect(sesi.type).toBe('auto');
    expect(sesi.ditetapkanSebelumKonteks).toBeNull();
  });

  it('still opens the context when the browser refuses the session type', async () => {
    vi.stubGlobal('navigator', {
      audioSession: {
        get type(): string {
          return 'auto';
        },
        set type(_v: string) {
          throw new Error('NotSupportedError');
        },
      },
    });
    const e = new EnjinAudio(cfg.audio, async () => new ArrayBuffer(0));
    expect(() => e.buka()).not.toThrow();
    await tunggu();
    expect(KonteksPalsu.terakhir).not.toBeNull();
  });
});
