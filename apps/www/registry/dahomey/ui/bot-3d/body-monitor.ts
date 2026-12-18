import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { ceramic, darkGlass, faceMaterial, lamp, silver, type FaceUniforms, type SharedTextures } from "./materials";
import { spring, type BotLook } from "./motion";
import { RoundedCylinder, disposeTree, eyeIndex, glaze, listenRing, mountAccessory, screenLight, type Rig, type RigFrame } from "./parts";

/*
 * Monitor: a retro CRT on a swivel stand. A deep glazed case, a bulging glass tube with an LED
 * matrix face, two silver knobs and a drive light. It swivels on its stand toward the pointer;
 * the drive light flickers while thinking, the knobs turn as it listens, the tube bounces a
 * little on its springs while speaking. Its antenna is a pair of rabbit ears.
 */

const FLOOR = -1.18;

/** A plane bulged toward +z like a picture tube (UVs kept for the face). */
function tube(w: number, h: number, bulge: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h, 32, 24);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / (h / 2);
    p.setZ(i, bulge * (1 - x * x) * (1 - y * y));
  }
  g.computeVertexNormals();
  return g;
}

/** Two telescopic rods in a V, with ball tips; they sway on springs. */
function rabbitEars(metal: THREE.Material, tipMat: THREE.Material) {
  const group = new THREE.Group();
  const ears = [-1, 1].map((side) => {
    const g = new THREE.Group();
    g.rotation.z = side * -0.5;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.78, 12), metal);
    rod.position.y = 0.39;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), tipMat);
    tip.position.y = 0.8;
    g.add(rod, tip);
    group.add(g);
    return { g, side, x: 0, v: 0 };
  });
  const hub = new THREE.Mesh(new RoundedCylinder(0.12, 0.08, 0.03), metal);
  group.add(hub);
  let prev = 0;
  return {
    group,
    update(f: RigFrame, yaw: number) {
      const dt = Math.max(f.dt, 1 / 240);
      const yv = (yaw - prev) / dt;
      prev = yaw;
      for (const e of ears) {
        [e.x, e.v] = spring(e.x, e.v, yv * 0.04 + f.m.speak * f.voice * 0.06 * Math.sin(f.t * 8 + e.side), dt, 80, 6);
        e.g.rotation.z = e.side * -0.5 + THREE.MathUtils.clamp(e.x, -0.5, 0.5) + e.side * f.m.listen * -0.18;
      }
    },
  };
}

export function monitorRig(t: SharedTextures, look: BotLook): Rig {
  const root = new THREE.Group();
  const metal = silver(t, 3);
  const caseMat = ceramic(new THREE.Color());
  caseMat.roughness = 0.5;
  caseMat.clearcoat = 0.55;
  const trimMat = ceramic(new THREE.Color());

  // The stand: a glazed foot and a silver swivel post.
  const foot = new THREE.Mesh(new RoundedCylinder(0.5, 0.12, 0.05), trimMat);
  foot.scale.z = 0.75;
  foot.position.y = FLOOR + 0.06;
  root.add(foot);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.32, 24), metal);
  post.position.y = FLOOR + 0.27;
  root.add(post);

  // The set swivels and tilts on top of the post.
  const swivel = new THREE.Group();
  swivel.position.y = FLOOR + 0.42;
  root.add(swivel);
  const set = new THREE.Group();
  set.position.y = 0.72;
  swivel.add(set);

  const W = 1.78 + look.variant * 0.14;
  const H = 1.4 - look.variant * 0.06;
  const front = new THREE.Mesh(new RoundedBoxGeometry(W, H, 0.56, 6, 0.16), caseMat);
  set.add(front);
  // The deep back of the tube housing, narrower.
  const back = new THREE.Mesh(new RoundedBoxGeometry(W * 0.7, H * 0.72, 0.7, 6, 0.2), caseMat);
  back.position.set(0, 0.02, -0.5);
  set.add(back);
  // Vents: thin dark slots on the back's top.
  const ventMat = darkGlass();
  for (let i = 0; i < 5; i++) {
    const slot = new THREE.Mesh(new RoundedBoxGeometry(W * 0.4, 0.02, 0.06, 2, 0.01), ventMat);
    slot.position.set(0, H * 0.36 + 0.005, -0.3 - i * 0.1);
    set.add(slot);
  }

  // The tube: a recessed dark bezel, the bulging glass, the face light on it.
  const SW = W - 0.36;
  const SH = H - 0.5;
  const sy = 0.12;
  const recess = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.08, SH + 0.08, 0.1, 6, 0.1), trimMat);
  recess.position.set(0, sy, 0.25);
  set.add(recess);
  // A tube reflects the room softly; a sharp bright one would wash the face out.
  const glassMat = darkGlass();
  glassMat.envMapIntensity = 0.35;
  glassMat.clearcoatRoughness = 0.2;
  const glass = new THREE.Mesh(tube(SW, SH, 0.05), glassMat);
  glass.position.set(0, sy, 0.3);
  set.add(glass);
  const face = faceMaterial({
    origin: [0.5, 0.5],
    size: [SW, SH],
    gap: 0.26,
    eyeY: 0.06,
    scale: 1,
    mouthY: -0.2,
    smile: 1,
    scan: 1,
    sweep: look.eyes === "visor" ? 1 : 0,
  });
  const u = face.uniforms as FaceUniforms;
  u.uStyle.value = eyeIndex(look);
  const faceMesh = new THREE.Mesh(tube(SW - 0.06, SH - 0.06, 0.05), face);
  faceMesh.position.set(0, sy, 0.303);
  set.add(faceMesh);

  // Under the tube: two knobs and a drive light.
  const knobs = [0.34, 0.6].map((x) => {
    const k = new THREE.Group();
    k.position.set(W / 2 - x, -H / 2 + 0.16, 0.28);
    k.rotation.x = Math.PI / 2;
    const body = new THREE.Mesh(new RoundedCylinder(0.07, 0.06, 0.02), metal);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.064, 0.05), ventMat);
    mark.position.set(0, 0, 0.035);
    k.add(body, mark);
    set.add(k);
    return k;
  });
  const ledMat = lamp(new THREE.Color());
  const led = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.035, 0.03, 2, 0.012), ledMat);
  led.position.set(-W / 2 + 0.32, -H / 2 + 0.16, 0.28);
  set.add(led);

  let ears: ReturnType<typeof rabbitEars> | null = null;
  const tipMat = ceramic(new THREE.Color());
  const acc =
    look.accessory === "antenna"
      ? null
      : mountAccessory(t, look, set, { top: new THREE.Vector3(0, H / 2, 0), halfWidth: W / 2, topY: H / 2, pod: 0.3, z: -0.05 });
  if (look.accessory === "antenna") {
    ears = rabbitEars(metal, tipMat);
    ears.group.position.set(0, H * 0.36, -0.42);
    set.add(ears.group);
  }

  const ring = listenRing(0.78, FLOOR + 0.004);
  root.add(ring.group);

  const ledBase = new THREE.Color();
  let knob = 0;
  let bounce = 0;
  let bounceV = 0;

  return {
    root,
    radius: 1.55 + (ears ? 0.2 : 0),
    centerY: -0.18 + (ears ? 0.2 : 0),
    float: 0.25,
    floorY: FLOOR,
    update(f: RigFrame) {
      const { m } = f;
      const T = f.t;
      const dt = Math.max(f.dt, 1 / 240);
      // Swivel and tilt on the stand; a little shrug while thinking.
      swivel.rotation.y = m.look[0] * 0.55 + m.think * 0.12 * Math.sin(T * 0.8);
      set.rotation.x = -m.look[1] * 0.22 + m.listen * 0.08;
      set.rotation.z = -m.look[0] * 0.04 + m.think * 0.06 * Math.sin(T * 1.6);
      // The set bounces on its post: syllables while speaking, a jump after a click.
      [bounce, bounceV] = spring(bounce, bounceV, m.speak * f.voice * 0.05 + f.happy * 0.05, dt, 220, 12);
      set.position.y = 0.72 + bounce;
      // The knobs turn as it listens (tuning in), the drive light flickers while thinking.
      knob += dt * (m.listen * (1 + f.voice * 3) + m.think * 0.4);
      knobs[0]!.rotation.y = knob;
      knobs[1]!.rotation.y = -knob * 0.6;
      const flicker = m.think * (Math.sin(T * 23) * Math.sin(T * 7.3) > 0.1 ? 1.4 : 0.15);
      const lit = 0.55 + flicker + m.listen * (0.4 + f.voice) + m.speak * f.voice + f.happy;
      ledMat.color.copy(ledBase).multiplyScalar(lit);

      u.uTime.value = T;
      u.uLook.value.set(m.look[0], m.look[1]);
      u.uOpen.value = f.open;
      u.uSquint.value = (look.eyes === "almond" ? 0.28 : 0.08) + m.squint + f.happy * 0.2;
      u.uHappy.value = f.happy;
      u.uVoice.value = f.voice;
      u.uThink.value = m.think;
      u.uListen.value = m.listen;
      u.uSpeak.value = m.speak;
      u.uHover.value = m.hover;
      acc?.update(f);
      ears?.update(f, swivel.rotation.y);
      ring.update(f);
    },
    setColors(c) {
      glaze(caseMat, c.primary);
      glaze(trimMat, c.primary.clone().multiplyScalar(0.55));
      glaze(tipMat, c.second);
      screenLight(c.second, u.uEye.value, 1.7);
      screenLight(c.second, ledBase, 1.5);
      acc?.setColors(c.primary, c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}
