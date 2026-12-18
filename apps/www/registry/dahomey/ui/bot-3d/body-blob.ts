import * as THREE from "three";

import { darkGlass, lamp, soft, type SharedTextures } from "./materials";
import { spring, type BotLook } from "./motion";
import { antenna, disposeTree, glaze, listenRing, type Rig, type RigFrame, type RigTier } from "./parts";

/*
 * Blob: a soft silicone creature that sits on the floor. Its surface is a living field (it
 * jiggles at rest, ripples while listening, swirls while thinking and pulses with the voice),
 * computed on the GPU for the skin and again on the CPU for the few points that ride on it:
 * the bead eyes, the mouth and the antenna.
 */

/** The floor the blob sits on (body space). */
const FLOOR = -0.74;

/** What drives the field this frame. */
interface Field {
  t: number;
  wob: number;
  speak: number;
  think: number;
  listen: number;
  /** -1..1: a taller drop (negative) or a rounder mochi (positive). */
  variant: number;
}

const smax = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};

/** Radius of the skin along the unit direction `n` (keep in step with `FIELD_GLSL`). */
function radius(n: THREE.Vector3, f: Field): number {
  const tip = 0.16 - f.variant * 0.08;
  let r = 1 - 0.07 * n.y + tip * Math.max(n.y, 0) ** 10;
  const T = f.t;
  r +=
    f.wob *
    (0.03 * Math.sin(3.1 * n.x + 1.7 * T) * Math.sin(2.3 * n.y + 1.1 * T) +
      0.025 * Math.sin(2.7 * n.z + 2.9 * n.y - 1.3 * T) +
      0.018 * Math.sin(4 * n.x - 3 * n.z + 2.1 * T));
  r += f.speak * 0.05 * Math.sin(7 * n.y - T * 10) * (0.4 + 0.6 * Math.max(n.z, 0));
  r += f.think * 0.05 * Math.sin(3 * Math.atan2(n.z, n.x) + T * 2.4 + n.y * 2.5) * (1 - Math.abs(n.y));
  r += f.listen * 0.022 * Math.sin(13 * n.y + T * 8);
  return r;
}

/** The skin point along `n`: the field, squashed a little, the bottom pressed flat on the floor. */
function skin(n: THREE.Vector3, f: Field, out: THREE.Vector3): THREE.Vector3 {
  const width = 1 + f.variant * 0.06;
  out.copy(n).multiplyScalar(radius(n, f));
  out.x *= width;
  out.z *= width;
  out.y = smax(out.y * 0.9, FLOOR, 0.22);
  return out;
}

const FIELD_GLSL = /* glsl */ `
uniform float uBT, uBWob, uBSpeak, uBThink, uBListen, uBVariant;
float bSmax(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }
float bRadius(vec3 n) {
  float tip = 0.16 - uBVariant * 0.08;
  float r = 1.0 - 0.07 * n.y + tip * pow(max(n.y, 0.0), 10.0);
  float T = uBT;
  r += uBWob * (0.03 * sin(3.1 * n.x + 1.7 * T) * sin(2.3 * n.y + 1.1 * T)
      + 0.025 * sin(2.7 * n.z + 2.9 * n.y - 1.3 * T)
      + 0.018 * sin(4.0 * n.x - 3.0 * n.z + 2.1 * T));
  r += uBSpeak * 0.05 * sin(7.0 * n.y - T * 10.0) * (0.4 + 0.6 * max(n.z, 0.0));
  r += uBThink * 0.05 * sin(3.0 * atan(n.z, n.x) + T * 2.4 + n.y * 2.5) * (1.0 - abs(n.y));
  r += uBListen * 0.022 * sin(13.0 * n.y + T * 8.0);
  return r;
}
vec3 bSkin(vec3 n) {
  float width = 1.0 + uBVariant * 0.06;
  vec3 p = n * bRadius(n);
  p.xz *= width;
  p.y = bSmax(p.y * 0.9, ${FLOOR.toFixed(3)}, 0.22);
  return p;
}
`;

/** The skin's material: soft silicone whose vertices follow the field, normals by finite differences. */
function skinMaterial(color: THREE.Color) {
  const mat = soft(color);
  const uniforms = {
    uBT: { value: 0 },
    uBWob: { value: 1 },
    uBSpeak: { value: 0 },
    uBThink: { value: 0 },
    uBListen: { value: 0 },
    uBVariant: { value: 0 },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${FIELD_GLSL}`)
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec3 bn = normalize(position);
        vec3 bt = normalize(cross(bn, abs(bn.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
        vec3 bb = cross(bn, bt);
        vec3 bp = bSkin(bn);
        vec3 bpt = bSkin(normalize(bn + bt * 0.012));
        vec3 bpb = bSkin(normalize(bn + bb * 0.012));
        vec3 objectNormal = normalize(cross(bpt - bp, bpb - bp));
        if (dot(objectNormal, bn) < 0.0) objectNormal = -objectNormal;
        #ifdef USE_TANGENT
          vec3 objectTangent = bt;
        #endif
        `,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = bp;");
  };
  // Every blob shares one program: the field is the same, only uniforms differ.
  mat.customProgramCacheKey = () => "dahomey-blob-skin";
  return { mat, uniforms };
}

export function blobRig(t: SharedTextures, look: BotLook, tier: RigTier = "high"): Rig {
  const root = new THREE.Group();
  // The body pivots on the floor: it leans and squashes like jelly.
  const body = new THREE.Group();
  body.position.y = FLOOR;
  root.add(body);
  const inner = new THREE.Group();
  inner.position.y = -FLOOR;
  body.add(inner);

  const { mat: skinMat, uniforms } = skinMaterial(new THREE.Color());
  uniforms.uBVariant.value = look.variant;
  const segs = tier === "high" ? [128, 96] : [64, 48];
  const skinMesh = new THREE.Mesh(new THREE.SphereGeometry(1, segs[0], segs[1]), skinMat);
  // The shadow map would see the undeformed sphere: the skin only receives.
  skinMesh.userData.noShadow = true;
  skinMesh.receiveShadow = true;
  skinMesh.frustumCulled = false;
  inner.add(skinMesh);

  // Bead eyes: glossy dark glass, a lit iris and a pupil that roll inside, a fixed glint.
  const size: Record<string, [number, number]> = { round: [0.13, 0.13], pill: [0.09, 0.17], dot: [0.075, 0.075] };
  const [ew, eh] = size[look.eyes] ?? size.round!;
  const irisOn = look.eyes !== "dot";
  const beadMat = darkGlass();
  beadMat.roughness = 0.08;
  beadMat.clearcoatRoughness = 0.02;
  const irisMat = lamp(new THREE.Color());
  const pupilMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.004, 0.004, 0.006) });
  const glintMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false });
  const happyMat = darkGlass();
  const cap = (r: number, theta: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 8, 0, Math.PI * 2, 0, theta), m);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  const eyes = [-1, 1].map((side) => {
    const g = new THREE.Group();
    const bead = new THREE.Group();
    bead.scale.set(ew, eh, 0.075);
    g.add(bead);
    bead.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), beadMat));
    const roll = new THREE.Group();
    bead.add(roll);
    if (irisOn) {
      roll.add(cap(1.006, 0.66, irisMat));
      roll.add(cap(1.012, 0.36, pupilMat));
    }
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), glintMat);
    glint.position.set(-0.34, 0.4, 0.86);
    bead.add(glint);
    // Happy eyes: two little arches.
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.024, 12, 32, Math.PI), happyMat);
    arch.position.y = -0.03;
    arch.visible = false;
    g.add(arch);
    inner.add(g);
    return { g, bead, roll, arch, side };
  });

  // The mouth: a dark opening that talks, and a small smile at rest.
  const mouthMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.02, 0.012, 0.012), roughness: 0.6, clearcoat: 0.6 });
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mouthMat);
  const smile = new THREE.Group();
  const smileArc = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 32, Math.PI), happyMat);
  smileArc.rotation.z = Math.PI;
  smileArc.position.y = 0.04;
  smile.add(smileArc);
  inner.add(mouth, smile);

  // A spring antenna that rides the top of the skin.
  let ant: ReturnType<typeof antenna> | null = null;
  if (look.accessory === "antenna") {
    ant = antenna(t, new THREE.Vector3(), 0);
    ant.group.scale.setScalar(0.85);
    inner.add(ant.group);
  }

  const ring = listenRing(0.82, FLOOR + 0.005);
  root.add(ring.group);

  const field: Field = { t: 0, wob: 1, speak: 0, think: 0, listen: 0, variant: look.variant };
  const dir = new THREE.Vector3();
  const p = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);
  const irisBase = new THREE.Color();
  let jiggle = 0;
  let jiggleV = 0;

  /** Puts `obj` on the skin along `d`, facing out, `inset` into it. */
  const ride = (obj: THREE.Object3D, d: THREE.Vector3, inset: number) => {
    skin(dir.copy(d).normalize(), field, p);
    nrm.copy(p).normalize();
    obj.position.copy(p).addScaledVector(nrm, -inset);
    obj.quaternion.setFromUnitVectors(Z, nrm);
  };

  return {
    root,
    radius: 1.42,
    centerY: 0.12,
    float: 0,
    floorY: FLOOR,
    update(f: RigFrame) {
      const { m } = f;
      const T = f.t;
      field.t = T;
      // A click or a voice peak shakes the jelly; it settles on a spring.
      [jiggle, jiggleV] = spring(jiggle, jiggleV, f.happy * 1.2 + m.speak * f.voice * 0.5, Math.max(f.dt, 1 / 240), 60, 5);
      field.wob = 0.55 + m.energy * 0.15 + Math.abs(jiggle) * 0.9 + m.hover * 0.25;
      field.speak = m.speak * f.voice;
      field.think = m.think;
      field.listen = m.listen * (0.25 + f.voice * 0.6);
      uniforms.uBT.value = T;
      uniforms.uBWob.value = field.wob;
      uniforms.uBSpeak.value = field.speak;
      uniforms.uBThink.value = field.think;
      uniforms.uBListen.value = field.listen;

      // Posture: breathing squash, a lean toward the pointer, stretch while listening, a twist while thinking.
      const breath = Math.sin(T * 2.1) * 0.022 + Math.sin(T * 0.8) * 0.01;
      const stretch = 1 + breath + m.listen * 0.06 + m.speak * f.voice * 0.05 + jiggle * 0.05;
      body.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
      body.rotation.z = -m.look[0] * 0.14 + m.think * 0.08 * Math.sin(T * 1.1);
      body.rotation.x = -m.look[1] * 0.08 + m.listen * 0.14;
      inner.rotation.y = m.look[0] * 0.22 + m.think * 0.16 * Math.sin(T * 1.3);

      // Eyes ride the skin, a little toward where it looks.
      const lx = m.look[0] * 0.16;
      const ly = m.look[1] * 0.12;
      const open = Math.max(0.06, f.open * (1 + m.listen * 0.08) * (1 - m.squint * 0.25));
      for (const e of eyes) {
        ride(e.g, dir.set(e.side * 0.34 + lx, 0.2 + ly, 0.92), 0.012);
        e.bead.scale.y = eh * open * (1 + m.hover * 0.06);
        e.bead.scale.x = ew * (1 + m.hover * 0.06);
        e.bead.visible = f.happy < 0.5;
        e.arch.visible = f.happy >= 0.5;
        // The eyeball rolls toward the gaze; the pupil opens while listening and narrows while thinking.
        e.roll.rotation.y = m.look[0] * 0.38;
        e.roll.rotation.x = -m.look[1] * 0.32;
        const pupil = 1 + m.listen * 0.15 - m.think * 0.2;
        e.roll.children[1]?.scale.setScalar(pupil);
      }
      irisMat.color.copy(irisBase).multiplyScalar(0.85 + m.energy * 0.5 + f.happy * 0.4);

      // Mouth: a smile at rest, an "o" while listening, a small sideways line while thinking, open with the voice.
      ride(smile, dir.set(lx * 0.8, -0.1 + ly * 0.6, 0.99), 0.004);
      const rest = Math.max(0, 1 - m.listen - m.think - m.speak) + f.happy;
      smile.scale.setScalar(Math.min(1, rest) * (1 + f.happy * 0.4) + 1e-3);
      ride(mouth, dir.set(lx * 0.8 + m.think * 0.06, -0.1 + ly * 0.6, 0.99), 0.03);
      const talk = m.speak * (0.15 + f.voice * 0.85);
      const w = 0.03 + m.listen * 0.03 + m.think * 0.035 + talk * 0.075;
      const h = 0.008 + m.listen * 0.035 + m.think * 0.004 + talk * 0.1;
      mouth.scale.set(w, h, 0.04);
      mouth.visible = rest < 0.98 && f.happy < 0.5;

      if (ant) {
        ride(ant.group, dir.set(look.variant * 0.15, 1, 0), 0.03);
        ant.update(f, inner);
      }
      ring.update(f);
    },
    setColors(c) {
      glaze(skinMat, c.primary);
      skinMat.sheenColor.copy(c.primary).lerp(new THREE.Color(1, 1, 1), 0.4);
      irisBase.copy(c.second).lerp(new THREE.Color(1, 1, 1), 0.12);
      ant?.setColor(c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}
