import * as THREE from "three";

import { ceramic, frosted, lamp, silver, type SharedTextures } from "./materials";
import { BOT3D_EYES, spring, type BotLook, type Motion } from "./motion";
import { ORB_TIERS } from "./shaders";

/*
 * What every body shares: the rig contract, colour helpers, the head pose, rounded shapes,
 * the listening ripples and the accessories.
 */

/** The bot's colours, linear: body and light (eyes, rings, accents). */
export interface BotColors {
  primary: THREE.Color;
  second: THREE.Color;
  third: THREE.Color;
}

/** What a rig reads each frame. */
export interface RigFrame {
  /** Animated seconds and the frame's step (s). */
  t: number;
  dt: number;
  m: Motion;
  /** Lids with the blink applied. */
  open: number;
  happy: number;
  voice: number;
}

export interface Rig {
  root: THREE.Group;
  /** Framing: the radius (world units) the camera must show, and the centre's height. */
  radius: number;
  centerY: number;
  /** How much the bot floats (1 by default; 0 for a body that sits). */
  float?: number;
  /** Height of the floor under the bot (its contact shadow); below the framing sphere by default. */
  floorY?: number;
  update(f: RigFrame): void;
  setColors(c: BotColors): void;
  dispose(): void;
}

export type RigTier = keyof typeof ORB_TIERS;

export const WHITE = new THREE.Color(1, 1, 1);
export const PORCELAIN = new THREE.Color(0.86, 0.85, 0.82);
/** States' tones of the orb's iris (Ifa): listening blue, thinking teal, speaking violet. No gold. */
export const TONE_LISTEN = new THREE.Color("#4aa3ff");
export const TONE_THINK = new THREE.Color("#1fcfb4");
export const TONE_SPEAK = new THREE.Color("#a477ff");

export const eyeIndex = (look: BotLook) => BOT3D_EYES.indexOf(look.eyes);

/** A screen light colour from a theme colour: lightened toward white, so it reads as light. */
export function screenLight(c: THREE.Color, out: THREE.Color, intensity = 1.5): THREE.Color {
  return out.copy(c).lerp(WHITE, 0.55).multiplyScalar(intensity);
}

export function glaze(m: THREE.MeshPhysicalMaterial, c: THREE.Color) {
  m.color.copy(c);
  m.sheenColor.copy(c).lerp(WHITE, 0.55);
}

export function disposeTree(root: THREE.Object3D) {
  const seen = new Set<unknown>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!seen.has(mesh.geometry)) mesh.geometry.dispose();
    seen.add(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (seen.has(m)) continue;
      seen.add(m);
      m.dispose();
    }
  });
}

/** Head turn toward the gaze, with the state's own posture. */
export function pose(head: THREE.Object3D, f: RigFrame, k = 1) {
  const { m } = f;
  head.rotation.y = m.look[0] * 0.42 * k;
  head.rotation.x = -m.look[1] * 0.28 * k + m.listen * 0.06 + f.voice * m.speak * 0.05;
  head.rotation.z = -m.look[0] * 0.06 + m.think * 0.1 * Math.sin(f.t * 0.7) - m.listen * 0.1;
}

/** A cylinder with rounded edges (lathe), along y. */
export class RoundedCylinder extends THREE.LatheGeometry {
  constructor(radius: number, height: number, bevel: number) {
    const pts: THREE.Vector2[] = [];
    const h = height / 2;
    pts.push(new THREE.Vector2(0, -h));
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, -h + bevel + Math.sin(a) * bevel));
    }
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, h - bevel + Math.sin(a) * bevel));
    }
    pts.push(new THREE.Vector2(0, h));
    super(pts, 64);
  }
}

/** Ripples of light on the floor that answer the voice while listening (sonar, not a glow). */
export function listenRing(radius: number, y: number) {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(), transparent: true, opacity: 0, depthWrite: false });
  const geo = new THREE.RingGeometry(0.985, 1, 128);
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = y;
  ring.scale.setScalar(radius);
  const echoes = [0, 1, 2].map(() => {
    const e = new THREE.Mesh(geo, mat.clone());
    e.rotation.x = -Math.PI / 2;
    e.position.y = y;
    return e;
  });
  const group = new THREE.Group();
  group.add(ring, ...echoes);
  const update = (f: RigFrame) => {
    const on = f.m.listen;
    group.visible = on > 0.01;
    if (!group.visible) return;
    ring.scale.setScalar(radius * (1 + f.voice * 0.08));
    mat.opacity = on * (0.35 + 0.65 * f.voice);
    // Three echoes leave the ring and fade, one every 0.6 s.
    echoes.forEach((e, i) => {
      const p = (f.t / 1.8 + i / 3) % 1;
      e.scale.setScalar(radius * (1 + p * 0.7));
      const em = e.material as THREE.MeshBasicMaterial;
      em.color.copy(mat.color);
      em.opacity = on * (1 - p) ** 2 * (0.25 + 0.5 * f.voice);
    });
  };
  const setColor = (c: THREE.Color) => screenLight(c, mat.color, 1.2);
  return { group, update, setColor };
}

/** A silver rod on a spring with a frosted bulb and a light inside. */
export function antenna(t: SharedTextures, at: THREE.Vector3, lean: number) {
  const metal = silver(t, 2);
  const group = new THREE.Group();
  group.position.copy(at);
  group.rotation.z = lean;
  group.add(new THREE.Mesh(new RoundedCylinder(0.13, 0.08, 0.03), metal));
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.42, 20), metal);
  rod.position.y = 0.23;
  group.add(rod);
  const bulbMat = frosted();
  bulbMat.roughness = 0.22;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 40, 28), bulbMat);
  bulb.position.y = 0.5;
  group.add(bulb);
  const coreMat = lamp(new THREE.Color());
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), coreMat);
  core.position.y = 0.5;
  group.add(core);
  const base = new THREE.Color();
  let prevYaw = 0;
  let prevPitch = 0;
  let az = 0;
  let vz = 0;
  let ax = 0;
  let vx = 0;
  return {
    group,
    // The antenna lags behind the head's turns and springs back.
    update(f: RigFrame, head: THREE.Object3D) {
      const dt = Math.max(f.dt, 1 / 240);
      const yawV = (head.rotation.y - prevYaw) / dt;
      const pitchV = (head.rotation.x - prevPitch) / dt;
      prevYaw = head.rotation.y;
      prevPitch = head.rotation.x;
      [az, vz] = spring(az, vz, yawV * 0.05 + f.voice * f.m.speak * 0.05 * Math.sin(f.t * 9), dt);
      [ax, vx] = spring(ax, vx, -pitchV * 0.05, dt);
      group.rotation.z = lean + THREE.MathUtils.clamp(az, -0.6, 0.6);
      group.rotation.x = THREE.MathUtils.clamp(ax, -0.6, 0.6);
      const m = f.m;
      const lit = 0.9 + m.think * (0.8 + 0.8 * Math.sin(f.t * 6)) + m.speak * f.voice * 1.2 + m.listen * 0.5 + f.happy;
      coreMat.color.copy(base).multiplyScalar(lit);
    },
    setColor(c: THREE.Color) {
      screenLight(c, base, 1.6);
    },
  };
}

/** Headphones: a brushed silver band over the head and two glazed pods with a ring of light. */
export function headphones(t: SharedTextures, halfWidth: number, top: number, pod: number, z = -0.08) {
  const metal = silver(t, 3);
  const group = new THREE.Group();
  const R = halfWidth + 0.06;
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 20, 96, Math.PI), metal);
  band.scale.y = (top + 0.14) / R;
  band.position.z = z;
  group.add(band);
  const podMat = ceramic(new THREE.Color());
  const ledMat = lamp(new THREE.Color());
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(side * (halfWidth + 0.02), 0, z);
    const shell = new THREE.Mesh(new RoundedCylinder(pod, pod * 0.76, pod * 0.26), podMat);
    shell.rotation.z = Math.PI / 2;
    g.add(shell);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(pod * 0.6, pod * 0.6, 0.03, 48), metal);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * pod * 0.4;
    g.add(cap);
    const led = new THREE.Mesh(new THREE.TorusGeometry(pod * 0.74, 0.014, 10, 72), ledMat);
    led.rotation.y = Math.PI / 2;
    led.position.x = side * pod * 0.39;
    g.add(led);
    group.add(g);
  }
  const base = new THREE.Color();
  return {
    group,
    update(f: RigFrame) {
      const m = f.m;
      const lit = 0.25 + m.listen * (0.5 + f.voice * 1.4) + m.speak * f.voice * 0.9 + m.think * (0.4 + 0.3 * Math.sin(f.t * 5));
      ledMat.color.copy(base).multiplyScalar(lit);
    },
    setColors(body: THREE.Color, light: THREE.Color) {
      glaze(podMat, body);
      screenLight(light, base, 1.4);
    },
  };
}

export type Accessory = { update(f: RigFrame): void; setColors(body: THREE.Color, light: THREE.Color): void };

/** The head's accessory, mounted at the rig's anchors. */
export function mountAccessory(
  t: SharedTextures,
  look: BotLook,
  head: THREE.Object3D,
  a: { top: THREE.Vector3; halfWidth: number; topY: number; pod: number; z?: number },
): Accessory {
  if (look.accessory === "antenna") {
    const side = look.variant < -0.33 ? -1 : look.variant > 0.33 ? 1 : 0;
    const at = a.top.clone();
    at.x += side * a.halfWidth * 0.42;
    const ant = antenna(t, at, -side * 0.12);
    head.add(ant.group);
    return { update: (f) => ant.update(f, head), setColors: (_b, l) => ant.setColor(l) };
  }
  if (look.accessory === "headphones") {
    const hp = headphones(t, a.halfWidth, a.topY, a.pod, a.z);
    head.add(hp.group);
    return { update: hp.update, setColors: hp.setColors };
  }
  return { update: () => undefined, setColors: () => undefined };
}


export function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
