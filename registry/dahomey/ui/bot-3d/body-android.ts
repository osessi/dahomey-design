import * as THREE from "three";

import { ceramic, darkGlass, faceMaterial, lamp, silver, type FaceUniforms, type SharedTextures } from "./materials";
import { spring, type BotLook } from "./motion";
import { disposeTree, eyeIndex, glaze, listenRing, mountAccessory, pose, screenLight, type Rig, type RigFrame } from "./parts";

/*
 * Android: a tall glazed pill with an egg head on a silver neck and two arms. The hands are
 * where its personality lives: they hang and sway at rest, cup an ear while listening, hold the
 * chin while thinking, explain while speaking and wave after a click. Each hand springs toward
 * its target and a two-bone solver places the arm.
 */

/** The body's profile: an egg, boxier at the shoulders, tapering to a rounded point below. */
function bodyProfile(rx: number, top: number, bottom: number, y0: number): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const th = -Math.PI / 2 + (i / N) * Math.PI;
    const s = Math.sin(th);
    const c = Math.cos(th);
    const up = s > 0;
    const p = up ? 2.7 : 2;
    const x = rx * Math.abs(c) ** (2 / p);
    const y = y0 + (up ? top : bottom) * Math.sign(s) * Math.abs(s) ** (2 / p);
    pts.push(new THREE.Vector2(Math.max(x, 1e-4), y));
  }
  pts[0]!.x = 0;
  pts[N]!.x = 0;
  return pts;
}

/** Radius of the profile at height y (for parts set on the surface). */
function profileX(pts: THREE.Vector2[], y: number) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if ((a.y - y) * (b.y - y) <= 0) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1);
  }
  return 0;
}

const DOWN = new THREE.Vector3(0, -1, 0);
const UPPER = 0.44;
const FORE = 0.42;

/** One arm: shoulder ball, upper arm, elbow ball, forearm and a mitten hand, placed by a two-bone solver. */
function arm(side: number, shoulder: THREE.Vector3, skin: THREE.Material, metal: THREE.Material) {
  const group = new THREE.Group();
  const capsule = (r: number, len: number) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len - 2 * r, 8, 24), skin);
    m.position.y = -len / 2;
    g.add(m);
    return g;
  };
  const upper = capsule(0.088, UPPER);
  const fore = capsule(0.082, FORE);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 28, 20), metal);
  ball.position.copy(shoulder);
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), metal);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), skin);
  hand.scale.set(0.85, 1.05, 0.72);
  group.add(ball, upper, elbow, fore, hand);
  upper.position.copy(shoulder);

  // Where the elbow points: back, down and out.
  const pole = new THREE.Vector3(side * 0.5, -0.4, -1).normalize();
  const d = new THREE.Vector3();
  const w = new THREE.Vector3();
  const e = new THREE.Vector3();
  const u = new THREE.Vector3();
  const h = new THREE.Vector3();
  const pos = new THREE.Vector3(side * 0.72, -0.82, 0.08);
  const vel = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  return {
    group,
    pos,
    /** Springs the hand toward `target` (body space) and solves the arm. */
    reach(target: THREE.Vector3, dt: number, stiffness = 70, damping = 11) {
      for (const k of ["x", "y", "z"] as const) [pos[k], vel[k]] = spring(pos[k], vel[k], target[k], dt, stiffness, damping);
      d.copy(pos).sub(shoulder);
      const D = THREE.MathUtils.clamp(d.length(), Math.abs(UPPER - FORE) + 0.02, UPPER + FORE - 0.002);
      d.normalize();
      const cosA = (UPPER * UPPER + D * D - FORE * FORE) / (2 * UPPER * D);
      const a = Math.acos(THREE.MathUtils.clamp(cosA, -1, 1));
      w.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
      u.copy(d).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
      e.copy(shoulder).addScaledVector(u, UPPER);
      h.copy(shoulder).addScaledVector(d, D);
      upper.quaternion.setFromUnitVectors(DOWN, u);
      elbow.position.copy(e);
      fore.position.copy(e);
      fore.quaternion.setFromUnitVectors(DOWN, tmp.copy(h).sub(e).normalize());
      hand.position.copy(h);
      hand.quaternion.copy(fore.quaternion);
    },
  };
}

export function androidRig(t: SharedTextures, look: BotLook): Rig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const tall = 1 + look.variant * 0.08;

  // The pill: glazed ceramic, a fine silver seam at the waist and a status light on the chest.
  const skinMat = ceramic(new THREE.Color());
  const profile = bodyProfile(0.56, 0.44, 0.98 * tall, -0.3);
  const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), skinMat);
  body.add(torso);
  const metal = silver(t, 3);
  const seamY = -0.5;
  const seam = new THREE.Mesh(new THREE.TorusGeometry(profileX(profile, seamY) + 0.004, 0.012, 10, 96), metal);
  seam.rotation.x = Math.PI / 2;
  seam.position.y = seamY;
  body.add(seam);

  const chestY = -0.12;
  const chestZ = profileX(profile, chestY);
  const chest = new THREE.Group();
  chest.position.set(0, chestY, chestZ - 0.012);
  body.add(chest);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.016, 12, 48), metal);
  chest.add(bezel);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.08, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), darkGlass());
  lens.scale.z = 0.45;
  lens.rotation.x = Math.PI / 2;
  chest.add(lens);
  const coreMat = lamp(new THREE.Color());
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.042, 24, 16), coreMat);
  core.scale.z = 0.6;
  core.position.z = 0.02;
  chest.add(core);

  // Neck and the egg head.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.2, 32), metal);
  neck.position.y = 0.2;
  body.add(neck);
  const head = new THREE.Group();
  head.position.y = 0.3;
  body.add(head);
  const shape = new THREE.Group();
  const hs = new THREE.Vector3(0.6, 0.5, 0.56).multiplyScalar(1 - look.variant * 0.04);
  shape.scale.copy(hs);
  shape.position.y = 0.42;
  head.add(shape);
  shape.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), skinMat));

  // The visor: dark glass round the front of the head, the face light on it, silver lips.
  const PHI = 2.05;
  const THETA = 0.86;
  const T0 = Math.PI / 2 - THETA / 2 - 0.03;
  shape.add(new THREE.Mesh(new THREE.SphereGeometry(1.02, 80, 24, Math.PI / 2 - PHI / 2, PHI, T0, THETA), darkGlass()));
  for (const th of [T0, T0 + THETA]) {
    const r = Math.sin(th) * 1.025;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 10, 96, PHI + 0.02), metal);
    lip.rotation.x = Math.PI / 2;
    lip.rotation.z = Math.PI / 2 - PHI / 2 - 0.01;
    lip.position.y = Math.cos(th) * 1.025;
    shape.add(lip);
  }
  const face = faceMaterial({
    origin: [0.5, 0.5],
    size: [PHI * 1.025 * hs.x, THETA * 1.025 * hs.y],
    gap: 0.2,
    eyeY: 0.035,
    scale: 0.8,
    mouthY: -0.12,
    smile: 1,
    scan: 0.6,
    sweep: look.eyes === "visor" ? 1 : 0.6,
  });
  const u = face.uniforms as FaceUniforms;
  u.uStyle.value = eyeIndex(look);
  shape.add(new THREE.Mesh(new THREE.SphereGeometry(1.025, 80, 24, Math.PI / 2 - PHI / 2, PHI, T0, THETA), face));
  const acc = mountAccessory(t, look, head, {
    top: new THREE.Vector3(0, 0.42 + hs.y * 0.97, 0),
    halfWidth: hs.x,
    topY: hs.y,
    pod: 0.2,
    z: -0.02,
  });
  // Headphones sit on the head's centre line, not the neck's.
  if (look.accessory === "headphones") head.children[head.children.length - 1]!.position.y = 0.42;

  // Arms.
  const shoulderY = 0.02;
  const sx = profileX(profile, shoulderY) + 0.04;
  const arms = [-1, 1].map((side) => {
    const a = arm(side, new THREE.Vector3(side * sx, shoulderY, 0), skinMat, metal);
    body.add(a.group);
    return { side, ...a };
  });

  const ring = listenRing(0.6, -0.12 - 1.62 * 0.86);
  root.add(ring.group);

  const target = new THREE.Vector3();
  const coreBase = new THREE.Color();
  const extra = look.accessory === "antenna" ? 0.2 : 0;

  return {
    root,
    radius: 1.62 + extra * 0.5,
    centerY: -0.12 + extra,
    update(f: RigFrame) {
      const { m } = f;
      const T = f.t;
      const dt = Math.max(f.dt, 1 / 240);
      const rest = Math.max(0, 1 - m.listen - m.think - m.speak);

      // The body turns a little toward the gaze, the head the rest of the way.
      body.rotation.y = m.look[0] * 0.2 + m.think * 0.12;
      body.rotation.z = Math.sin(T * 0.9) * 0.025 * rest - m.listen * 0.05;
      body.rotation.x = m.listen * 0.08 - m.think * 0.03 + m.speak * f.voice * 0.03;
      pose(head, f, 0.8);
      head.rotation.z += -m.listen * 0.12 + m.think * 0.1;
      head.rotation.x += -m.think * 0.18;

      // Hands: one target per state, blended by the state weights, then sprung.
      for (const a of arms) {
        const s = a.side;
        const ph = s > 0 ? 0 : Math.PI;
        // At rest: hanging, swaying with the breath, opening a little on hover.
        target.set(s * (0.72 + m.hover * 0.08), -0.84 + Math.sin(T * 1.6 + ph) * 0.025 + m.hover * 0.1, 0.08 + Math.sin(T * 0.8 + ph) * 0.04 + m.hover * 0.12);
        target.multiplyScalar(rest);
        // Listening: the right hand cups the ear, the left stays down.
        target.add(tmpV.set(s > 0 ? 0.62 : -0.72, s > 0 ? 0.68 : -0.8, s > 0 ? 0.16 : 0.12).multiplyScalar(m.listen));
        // Thinking: the right hand holds the chin, the left crosses the belly under the right elbow.
        target.add(
          tmpV
            .set(s > 0 ? 0.08 + Math.sin(T * 1.7) * 0.015 : 0.24, s > 0 ? 0.42 : -0.28, s > 0 ? 0.6 : 0.74)
            .multiplyScalar(m.think),
        );
        // Speaking: both hands forward, explaining with the phrase.
        const beat = Math.sin(T * 3.1 + ph * 0.6) * 0.6 + Math.sin(T * 1.3 + ph) * 0.4;
        target.add(
          tmpV
            .set(s * (0.58 + beat * 0.08), -0.3 + f.voice * 0.18 + beat * 0.08 * (0.4 + f.voice), 0.66 + f.voice * 0.08)
            .multiplyScalar(m.speak),
        );
        // A click: the right hand waves.
        if (s > 0 && f.happy > 0) target.lerp(tmpV.set(0.92 + Math.sin(T * 15) * 0.13, 0.9, 0.22), f.happy);
        a.reach(target, dt, f.happy > 0 && s > 0 ? 160 : 70, f.happy > 0 && s > 0 ? 14 : 11);
      }

      // The chest light breathes at rest, follows the voice, and runs a slow blink while thinking.
      const lit =
        0.8 + rest * 0.35 * (0.5 + 0.5 * Math.sin(T * 1.6)) + m.listen * (0.5 + f.voice * 0.8) + m.speak * (0.3 + f.voice * 1.2) + m.think * (Math.sin(T * 7) > 0 ? 1.1 : 0.35) + f.happy * 0.8;
      coreMat.color.copy(coreBase).multiplyScalar(lit);

      u.uTime.value = T;
      u.uLook.value.set(m.look[0], m.look[1]);
      u.uOpen.value = f.open;
      u.uSquint.value = (look.eyes === "almond" ? 0.28 : 0.1) + m.squint + f.happy * 0.2;
      u.uHappy.value = f.happy;
      u.uVoice.value = f.voice;
      u.uThink.value = m.think;
      u.uListen.value = m.listen;
      u.uSpeak.value = m.speak;
      u.uHover.value = m.hover;
      acc.update(f);
      ring.update(f);
    },
    setColors(c) {
      glaze(skinMat, c.primary);
      screenLight(c.second, u.uEye.value, 1.7);
      screenLight(c.second, coreBase, 1.8);
      acc.setColors(c.primary, c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}

const tmpV = new THREE.Vector3();
