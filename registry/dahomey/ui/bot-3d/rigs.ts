import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { ceramic, darkGlass, faceMaterial, frosted, silver, type FaceUniforms, type SharedTextures } from "./materials";
import type { Bot3DKind, BotLook } from "./motion";
import {
  PORCELAIN,
  RoundedCylinder,
  TONE_LISTEN,
  TONE_SPEAK,
  TONE_THINK,
  disposeTree,
  eyeIndex,
  glaze,
  listenRing,
  mountAccessory,
  pose,
  roundedRect,
  screenLight,
  type Rig,
  type RigTier,
} from "./parts";
import { androidRig } from "./body-android";
import { blobRig } from "./body-blob";
import { capsuleRig } from "./body-capsule";
import { kineticRig } from "./body-kinetic";
import { monitorRig } from "./body-monitor";
import { ORB_HEAD_FRAGMENT, ORB_HEAD_VERTEX, ORB_TIERS } from "./shaders";

export type { BotColors, Rig, RigFrame, RigTier } from "./parts";

/* ------------------------------------------------------------------------------------------ */
/* Orb: the Ifa glass sphere as a head.                                                         */
/* ------------------------------------------------------------------------------------------ */

export function orbRig(t: SharedTextures, look: BotLook, tier: RigTier = "high"): Rig {
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);

  const uniforms = {
    uNoise: { value: t.noise },
    uObjCam: { value: new THREE.Vector3(0, 0, 6) },
    uA1: { value: new THREE.Color() },
    uA2: { value: new THREE.Color() },
    uTone: { value: new THREE.Color(1, 1, 1) },
    uWhite: { value: new THREE.Color(0.98, 0.96, 0.94) },
    uPupil: { value: new THREE.Color(0.002, 0.002, 0.004) },
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uEnergy: { value: 0 },
    uToneAmt: { value: 0 },
    uIris: { value: 0 },
    uMarks: { value: 0 },
    uMarkAngle: { value: 0 },
    uOpen: { value: 1 },
    uSquint: { value: 0 },
    uHappy: { value: 0 },
    uHover: { value: 0 },
    uVoice: { value: 0 },
    uWob: { value: 0 },
    uStyle: { value: eyeIndex(look) },
    uLook: { value: new THREE.Vector2() },
  };
  const sphereMat = new THREE.ShaderMaterial({
    vertexShader: ORB_HEAD_VERTEX,
    fragmentShader: ORB_HEAD_FRAGMENT,
    uniforms,
    defines: { ...ORB_TIERS[tier] },
    toneMapped: true,
  });
  const segs = tier === "high" ? [128, 96] : [64, 48];
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, segs[0], segs[1]), sphereMat);
  // The raymarch needs the camera in the sphere's own space.
  const inv = new THREE.Matrix4();
  sphere.onBeforeRender = (_r, _s, camera) => {
    inv.copy(sphere.matrixWorld).invert();
    uniforms.uObjCam.value.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv);
  };
  head.add(sphere);
  const acc = mountAccessory(t, look, head, { top: new THREE.Vector3(0, 0.97, 0), halfWidth: 1.06, topY: 1, pod: 0.34 });

  // The agumaga beads orbit while thinking.
  const beadMat = silver(t, 1);
  beadMat.roughness = 0.2;
  const beads = new THREE.Group();
  const beadGeo = new THREE.SphereGeometry(0.075, 24, 18);
  for (let i = 0; i < 8; i++) beads.add(new THREE.Mesh(beadGeo, beadMat));
  beads.rotation.x = 0.42;
  root.add(beads);

  const ring = listenRing(0.62, -1.38);
  root.add(ring.group);

  // Each orb starts its nebula at its own angle.
  let spin = look.variant * 3;
  let markAngle = 0;
  let beadAngle = 0;
  const tone = new THREE.Color();

  return {
    root,
    radius: look.accessory === "antenna" ? 1.6 : 1.55,
    centerY: look.accessory === "antenna" ? 0.05 : -0.05,
    update(f) {
      const { m } = f;
      pose(head, f);
      spin += f.dt * (0.1 + m.energy * 0.35);
      markAngle += f.dt * 2.2 * m.think;
      beadAngle += f.dt * 0.9;
      const u = uniforms;
      u.uTime.value = f.t;
      u.uSpin.value = spin;
      u.uEnergy.value = m.energy;
      u.uOpen.value = f.open;
      u.uSquint.value = m.squint + f.happy * 0.2;
      u.uHappy.value = f.happy;
      u.uHover.value = m.hover;
      u.uVoice.value = f.voice;
      u.uWob.value = Math.max(m.speak, m.listen * 0.6, m.think * 0.5);
      u.uLook.value.set(m.look[0], m.look[1]);
      const active = m.listen + m.think + m.speak;
      tone.setRGB(
        TONE_LISTEN.r * m.listen + TONE_THINK.r * m.think + TONE_SPEAK.r * m.speak,
        TONE_LISTEN.g * m.listen + TONE_THINK.g * m.think + TONE_SPEAK.g * m.speak,
        TONE_LISTEN.b * m.listen + TONE_THINK.b * m.think + TONE_SPEAK.b * m.speak,
      );
      if (active > 0.001) tone.multiplyScalar(1 / active);
      else tone.set(1, 1, 1);
      u.uTone.value.copy(tone);
      u.uToneAmt.value = Math.min(1, active);
      u.uIris.value = Math.min(1, active);
      u.uMarks.value = m.think;
      u.uMarkAngle.value = markAngle;

      beads.visible = m.think > 0.01;
      if (beads.visible)
        beads.children.forEach((b, i) => {
          const a = beadAngle + (i * Math.PI) / 4;
          const r = 1.3 + (1 - m.think) * 0.3;
          b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          b.scale.setScalar(m.think);
        });
      acc.update(f);
      ring.update(f);
    },
    setColors(c) {
      uniforms.uA1.value.copy(c.primary);
      uniforms.uA2.value.copy(c.second);
      acc.setColors(c.primary, c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Cube: a glazed rounded cube with a screen face and silver ears.                              */
/* ------------------------------------------------------------------------------------------ */


export function cubeRig(t: SharedTextures, look: BotLook): Rig {
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);
  // Proportions vary a little: wider and flatter, or taller.
  const W = 1.9 + look.variant * 0.14;
  const H = 1.56 - look.variant * 0.1;

  const bodyMat = ceramic(new THREE.Color());
  head.add(new THREE.Mesh(new RoundedBoxGeometry(W, H, 1.5, 8, 0.42), bodyMat));

  // The screen: a dark glass slab in a silver bezel, the face light on it.
  const SW = W - 0.54;
  const SH = H - 0.56;
  const glass = new THREE.Mesh(new RoundedBoxGeometry(SW, SH, 0.16, 6, 0.07), darkGlass());
  glass.position.z = 0.7;
  head.add(glass);
  const metal = silver(t, 2);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.07, SH + 0.07, 0.12, 6, 0.09), metal);
  bezel.position.z = 0.68;
  head.add(bezel);
  const face = faceMaterial({
    origin: [0, 0],
    size: [1 / 1.12, 1 / 1.12],
    gap: 0.27,
    eyeY: 0.09,
    scale: 1,
    mouthY: -0.22,
    smile: 1,
    scan: 1,
    sweep: look.eyes === "visor" ? 1 : 0,
  });
  const u = face.uniforms as FaceUniforms;
  u.uStyle.value = eyeIndex(look);
  const faceMesh = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(SW - 0.1, SH - 0.1, 0.12), 16), face);
  faceMesh.position.z = 0.781;
  head.add(faceMesh);

  // Ears: silver bolts with a glazed cap of the light colour (none under headphones).
  const capMat = ceramic(new THREE.Color());
  if (look.accessory !== "headphones")
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new RoundedCylinder(0.26, 0.14, 0.04), metal);
      ear.rotation.z = Math.PI / 2;
      ear.position.x = side * (W / 2 + 0.03);
      head.add(ear);
      const cap = new THREE.Mesh(new RoundedCylinder(0.15, 0.1, 0.04), capMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = side * (W / 2 + 0.12);
      head.add(cap);
    }
  const acc = mountAccessory(t, look, head, { top: new THREE.Vector3(0, H / 2, 0), halfWidth: W / 2, topY: H / 2, pod: 0.3, z: 0 });

  const ring = listenRing(0.75, -1.28);
  root.add(ring.group);

  return {
    root,
    radius: 1.6,
    centerY: look.accessory === "antenna" ? 0.1 : 0,
    update(f) {
      const { m } = f;
      pose(head, f, 0.9);
      u.uTime.value = f.t;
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
      glaze(bodyMat, c.primary);
      glaze(capMat, c.second);
      screenLight(c.second, u.uEye.value, 1.7);
      acc.setColors(c.primary, c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Drone: a porcelain shell with a wraparound visor and rotor pods.                             */
/* ------------------------------------------------------------------------------------------ */

export function droneRig(t: SharedTextures, look: BotLook): Rig {
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);

  const shellMat = ceramic(PORCELAIN.clone());
  const body = new THREE.Group();
  body.scale.set(1.08, 0.9 - look.variant * 0.06, 0.98);
  head.add(body);
  body.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), shellMat));

  // The visor: a band of dark glass round the front, centred on phi = π/2 (facing +z).
  const PHI = 2.1;
  const THETA = 0.78;
  const T0 = Math.PI / 2 - THETA / 2 - 0.05;
  body.add(new THREE.Mesh(new THREE.SphereGeometry(1.025, 80, 24, Math.PI / 2 - PHI / 2, PHI, T0, THETA), darkGlass()));
  const metal = silver(t, 4);
  for (const th of [T0, T0 + THETA]) {
    const r = Math.sin(th) * 1.03;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 10, 96, PHI + 0.02), metal);
    lip.rotation.x = Math.PI / 2;
    lip.rotation.z = Math.PI / 2 - PHI / 2 - 0.01;
    lip.position.y = Math.cos(th) * 1.03;
    body.add(lip);
  }
  const face = faceMaterial({
    origin: [0.5, 0.5],
    size: [PHI * 1.03 * 1.08, THETA * 1.03 * 0.9],
    gap: 0.36,
    eyeY: 0.03,
    scale: 1.45,
    mouthY: -0.2,
    smile: 0,
    scan: 0.6,
    sweep: 1,
  });
  const u = face.uniforms as FaceUniforms;
  u.uStyle.value = eyeIndex(look);
  body.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 80, 24, Math.PI / 2 - PHI / 2, PHI, T0, THETA), face));

  // Rotor pods: silver guards, frosted glass rotors spinning, glazed hubs.
  const hubMat = ceramic(new THREE.Color());
  const glass = frosted();
  const rotors: THREE.Object3D[] = [];
  const podY = look.accessory === "headphones" ? -0.32 : -0.12;
  for (const side of [-1, 1]) {
    const pod = new THREE.Group();
    pod.position.set(side * 1.2, podY, -0.1);
    pod.rotation.z = side * -0.12;
    pod.rotation.x = 0.32;
    pod.scale.setScalar(0.82);
    head.add(pod);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.36, 20), metal);
    arm.rotation.z = Math.PI / 2;
    arm.position.x = side * -0.2;
    pod.add(arm);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 16, 72), metal);
    guard.rotation.x = Math.PI / 2;
    guard.position.x = side * 0.22;
    pod.add(guard);
    const hub = new THREE.Mesh(new RoundedCylinder(0.11, 0.12, 0.04), hubMat);
    hub.position.x = side * 0.22;
    pod.add(hub);
    const rotor = new THREE.Group();
    rotor.position.set(side * 0.22, 0.02, 0);
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.09), glass);
      blade.position.x = 0.19;
      blade.rotation.x = 0.25;
      const holder = new THREE.Group();
      holder.rotation.y = (i * Math.PI * 2) / 3;
      holder.add(blade);
      rotor.add(holder);
    }
    pod.add(rotor);
    rotors.push(rotor);
  }
  const acc = mountAccessory(t, look, head, { top: new THREE.Vector3(0, 0.86, -0.05), halfWidth: 1.05, topY: 0.88, pod: 0.26, z: -0.12 });

  const ring = listenRing(0.7, -1.72);
  root.add(ring.group);

  let rotorAngle = look.variant;
  const shell = new THREE.Color();

  return {
    root,
    radius: 2.0,
    centerY: 0,
    update(f) {
      const { m } = f;
      pose(head, f, 0.8);
      // A drone banks into its turns.
      head.rotation.z += -m.look[0] * 0.08;
      rotorAngle += f.dt * (14 + m.energy * 18 + f.happy * 30);
      rotors.forEach((r, i) => (r.rotation.y = rotorAngle * (i ? -1 : 1)));
      u.uTime.value = f.t;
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
      // Porcelain, warmed by the body colour.
      glaze(shellMat, shell.copy(PORCELAIN).lerp(c.primary, 0.28));
      glaze(hubMat, c.primary);
      screenLight(c.second, u.uEye.value, 1.8);
      acc.setColors(c.primary, c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}

export const RIGS: Record<Bot3DKind, (t: SharedTextures, look: BotLook, tier: RigTier) => Rig> = {
  orb: orbRig,
  cube: (t, look) => cubeRig(t, look),
  drone: (t, look) => droneRig(t, look),
  blob: blobRig,
  android: androidRig,
  capsule: (t, look) => capsuleRig(t, look),
  monitor: (t, look) => monitorRig(t, look),
  kinetic: kineticRig,
};
