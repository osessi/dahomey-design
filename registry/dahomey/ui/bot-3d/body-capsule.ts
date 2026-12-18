import * as THREE from "three";

import { ceramic, darkGlass, faceMaterial, lamp, silver, type FaceUniforms, type SharedTextures } from "./materials";
import { spring, type BotLook } from "./motion";
import { disposeTree, eyeIndex, glaze, listenRing, mountAccessory, screenLight, type Rig, type RigFrame } from "./parts";

/*
 * Capsule: a glazed capsule head lying on its side, carried by a silver bellows neck that rises
 * from a domed base on the floor. A periscope: the head peeks toward the pointer, rises on its
 * neck to listen, circles slowly while thinking and nods with the voice; the neck follows on
 * springs.
 */

const FLOOR = -1.22;
const BASE_TOP = -0.98;
const HEAD_Y = 0.32;
const RINGS = 9;

/** A rounded-rectangle alpha mask (white inside), for panels cut from a curved surface. */
function roundedMask(w: number, h: number, r: number): THREE.DataTexture {
  const W = 128;
  const H = Math.max(8, Math.round((W * h) / w));
  const data = new Uint8Array(W * H * 4);
  const rx = (r / w) * W;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const qx = Math.max(Math.abs(x + 0.5 - W / 2) - (W / 2 - rx), 0);
      const qy = Math.max(Math.abs(y + 0.5 - H / 2) - (H / 2 - rx), 0);
      const d = Math.hypot(qx, qy) - rx;
      const v = Math.round(255 * Math.min(1, Math.max(0, 0.5 - d)));
      data.set([v, v, v, 255], (x + y * W) * 4);
    }
  const tex = new THREE.DataTexture(data, W, H);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** A w × h panel wrapped round a cylinder of radius r along x, centred on +z. */
function wrappedPanel(w: number, h: number, r: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h, 24, 24);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const a = p.getY(i) / r;
    p.setXYZ(i, p.getX(i), Math.sin(a) * r, Math.cos(a) * r);
  }
  g.computeVertexNormals();
  return g;
}

export function capsuleRig(t: SharedTextures, look: BotLook): Rig {
  const root = new THREE.Group();
  const metal = silver(t, 3);
  const bodyMat = ceramic(new THREE.Color());
  const trimMat = ceramic(new THREE.Color());

  // The base: a glazed dome on the floor with a silver collar and a status light.
  const base = new THREE.Group();
  base.position.y = FLOOR;
  root.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.56, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), trimMat);
  dome.scale.y = 0.46;
  base.add(dome);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 12, 48), metal);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.25;
  base.add(collar);
  const ledMat = lamp(new THREE.Color());
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), ledMat);
  led.position.set(0, 0.13, 0.5);
  base.add(led);

  // The bellows neck: silver rings set along a curve from the base to the head.
  const ringGeo = new THREE.TorusGeometry(0.105, 0.04, 12, 40);
  const rings = Array.from({ length: RINGS }, () => {
    const r = new THREE.Mesh(ringGeo, metal);
    root.add(r);
    return r;
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 16, 1, true), darkGlass());
  root.add(core);

  // The head: a capsule on its side, a dark glass screen wrapped round its front.
  const head = new THREE.Group();
  root.add(head);
  const wide = 1 + look.variant * 0.12;
  const R = 0.5;
  const L = 0.86 * wide;
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(R, L, 16, 64), bodyMat);
  shell.rotation.z = Math.PI / 2;
  head.add(shell);
  const SW = L + 0.34;
  const SH = 0.62;
  const glassMat = darkGlass();
  glassMat.alphaMap = roundedMask(SW, SH, 0.14);
  glassMat.alphaTest = 0.5;
  const screen = new THREE.Mesh(wrappedPanel(SW, SH, R + 0.006), glassMat);
  head.add(screen);
  const bezel = new THREE.Mesh(wrappedPanel(SW + 0.06, SH + 0.06, R + 0.002), metal.clone());
  (bezel.material as THREE.MeshPhysicalMaterial).alphaMap = roundedMask(SW + 0.06, SH + 0.06, 0.17);
  (bezel.material as THREE.MeshPhysicalMaterial).alphaTest = 0.5;
  head.add(bezel);
  const face = faceMaterial({
    origin: [0.5, 0.5],
    size: [SW, SH],
    gap: 0.25,
    eyeY: 0.04,
    scale: 0.95,
    mouthY: -0.17,
    smile: 1,
    scan: 0.8,
    sweep: 1,
  });
  const u = face.uniforms as FaceUniforms;
  u.uStyle.value = eyeIndex(look);
  head.add(new THREE.Mesh(wrappedPanel(SW - 0.04, SH - 0.04, R + 0.012), face));
  // End caps of the capsule: silver discs with a glazed button in the light colour.
  const capMat = ceramic(new THREE.Color());
  if (look.accessory !== "headphones")
    for (const side of [-1, 1]) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 40), metal);
      disc.rotation.z = Math.PI / 2;
      disc.position.x = side * (L / 2 + R - 0.06);
      head.add(disc);
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 28, 16), capMat);
      btn.scale.x = 0.5;
      btn.position.x = side * (L / 2 + R - 0.03);
      head.add(btn);
    }
  const acc = mountAccessory(t, look, head, { top: new THREE.Vector3(0, R * 0.97, 0), halfWidth: L / 2 + R * 0.8, topY: R, pod: 0.26, z: 0 });

  const ring = listenRing(0.7, FLOOR + 0.004);
  root.add(ring.group);

  // Head position and its velocity (springs), and the neck's curve.
  const pos = new THREE.Vector3(0, HEAD_Y, 0);
  const vel = new THREE.Vector3();
  const target = new THREE.Vector3();
  const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
  const tan = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  const down = new THREE.Vector3();
  const ledBase = new THREE.Color();
  let orbit = 0;

  return {
    root,
    radius: 1.5 + (look.accessory === "antenna" ? 0.15 : 0),
    centerY: -0.2 + (look.accessory === "antenna" ? 0.15 : 0),
    float: 0,
    floorY: FLOOR,
    update(f: RigFrame) {
      const { m } = f;
      const T = f.t;
      const dt = Math.max(f.dt, 1 / 240);
      orbit += dt * (0.4 + m.think * 1.6);
      // The head peeks toward the pointer, rises to listen, circles while thinking, nods with the voice.
      target.set(
        m.look[0] * 0.22 + Math.sin(T * 0.7) * 0.03 + m.think * Math.cos(orbit) * 0.16,
        HEAD_Y + Math.sin(T * 1.3) * 0.03 + m.listen * 0.2 + m.hover * 0.06 - m.think * 0.04 + m.speak * f.voice * 0.06 + f.happy * 0.18,
        m.look[1] * 0.06 + m.listen * 0.14 + m.think * Math.sin(orbit) * 0.1,
      );
      for (const k of ["x", "y", "z"] as const) [pos[k], vel[k]] = spring(pos[k], vel[k], target[k], dt, 55, 8);
      head.position.copy(pos);
      head.rotation.y = m.look[0] * 0.5;
      head.rotation.x = -m.look[1] * 0.3 + m.listen * 0.08 + m.speak * f.voice * 0.1 * Math.sin(T * 9);
      // Curious tilt: the head leans into its own sideways motion, plus a quizzical tilt while thinking.
      head.rotation.z = -vel.x * 0.25 - pos.x * 0.4 + m.think * 0.16 * Math.sin(T * 0.9) - m.listen * 0.12;

      // The neck from the base's collar to under the head, along the head's own down axis.
      down.set(0, -1, 0).applyEuler(head.rotation);
      const p0 = curve.v0.set(0, BASE_TOP, 0);
      curve.v1.set(0, BASE_TOP + 0.45, 0);
      const p3 = curve.v3.copy(pos).addScaledVector(down, R * 0.88);
      curve.v2.copy(p3).addScaledVector(down, 0.35);
      rings.forEach((r, i) => {
        const s = (i + 0.5) / RINGS;
        curve.getPoint(s, r.position);
        curve.getTangent(s, tan);
        r.quaternion.setFromUnitVectors(Y, tan);
        r.rotateX(Math.PI / 2);
      });
      core.position.copy(p0).add(p3).multiplyScalar(0.5);
      core.quaternion.setFromUnitVectors(Y, tan.copy(p3).sub(p0).normalize());
      core.scale.y = p0.distanceTo(p3);

      const lit = 0.6 + m.listen * (0.4 + f.voice) + m.speak * f.voice * 1.2 + m.think * (Math.sin(T * 6) > 0 ? 1 : 0.2) + f.happy;
      ledMat.color.copy(ledBase).multiplyScalar(lit);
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
      glaze(bodyMat, c.primary);
      glaze(trimMat, c.primary.clone().lerp(new THREE.Color(0.86, 0.85, 0.82), 0.55));
      glaze(capMat, c.second);
      screenLight(c.second, u.uEye.value, 1.7);
      screenLight(c.second, ledBase, 1.5);
      acc.setColors(c.primary, c.second);
      ring.setColor(c.second);
    },
    dispose() {
      glassMat.alphaMap?.dispose();
      (bezel.material as THREE.MeshPhysicalMaterial).alphaMap?.dispose();
      disposeTree(root);
    },
  };
}
