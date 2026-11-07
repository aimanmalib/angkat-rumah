import type { Koordinat } from '../../rules';
import { pose, zarahDaun, zarahDebu, zarahLampion, type Gerakan } from '../gerakan';
import { bulat, type Konteks } from './konteks';
import { lampionTunggal } from './lampion';
import { alfa, campur } from './warna';

/** Particles of the motion polish (PRD §4.4): dust at the feet, released lanterns, leaf confetti. Nothing when motion is reduced. */

export function lukisDebu(k: Konteks, o: Koordinat, g: Gerakan): void {
  if (!k.gerak) return;
  const warna = campur(k.p.tanah, k.p.pagar, 0.8);
  for (const z of zarahDebu(g, k.t, k.cfg.juice)) {
    k.g.fillStyle = alfa(warna, z.a);
    bulat(k.g, o.x + z.x * k.s, o.y + z.y * k.s, z.r * k.s);
  }
}

/** Lanterns rise from the set-down house; they always glow (a lantern let go is lit, whatever the time of day). */
export function lukisLampionNaik(k: Konteks, o: Koordinat, g: Gerakan): void {
  if (!k.gerak) return;
  for (const z of zarahLampion(g, k.t, k.cfg.juice)) {
    k.g.save();
    k.g.globalAlpha = z.a;
    k.g.translate(o.x + z.x * k.s, o.y + z.y * k.s);
    k.g.rotate(z.putar);
    lampionTunggal(k, 0, 0, z.warna, (z.r * k.s) / 8, true);
    k.g.restore();
  }
}

/** Leaf confetti over the whole canvas: a leaf is two arcs, spinning as it falls. */
export function lukisDaun(k: Konteks, lebar: number, tinggi: number, g: Gerakan): void {
  if (!k.gerak) return;
  const warna = k.cfg.juice.daun_warna;
  const { g: c } = k;
  for (const z of zarahDaun(g, k.t, k.cfg.juice)) {
    const panjang = k.s * 0.16 * z.r;
    c.save();
    c.globalAlpha = z.a;
    c.translate(z.x * lebar, z.y * tinggi);
    c.rotate(z.putar);
    // Flutter: the leaf's width narrows and widens as it turns over.
    c.scale(1, 0.35 + Math.abs(Math.cos(z.putar * 1.3)) * 0.65);
    c.fillStyle = warna[z.warna]!;
    c.beginPath();
    c.moveTo(-panjang, 0);
    c.quadraticCurveTo(0, -panjang * 0.7, panjang, 0);
    c.quadraticCurveTo(0, panjang * 0.7, -panjang, 0);
    c.fill();
    c.restore();
  }
}

/** The house pose at this frame, re-exported for the board so it reads one clock. */
export function poseRumah(k: Konteks, g: Gerakan): ReturnType<typeof pose> {
  return pose(g, k.t, k.gerak, k.cfg);
}
