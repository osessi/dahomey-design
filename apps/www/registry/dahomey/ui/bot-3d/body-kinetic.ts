import * as THREE from "three";

import { ceramic, darkGlass, faceMaterial, lamp, silver, type FaceUniforms, type SharedTextures } from "./materials";
import { spring, type BotLook } from "./motion";
import { disposeTree, eyeIndex, glaze, listenRing, pose, screenLight, type Rig, type RigFrame, type RigTier } from "./parts";

/*
 * Kinetic: a sphere of glazed plates over a lit core. The plates breathe out in a slow wave at
 * rest, ripple with the voice while listening, the bands counter-rotate while thinking, and
 * every plate lifts with the syllables while speaking; a click bursts them open on a spring.
 * The face looks out through a window in the front plates.
 */

/** Window in the front: half-width in longitude, latitude range (radians from the north pole). */
const WIN_PHI = Math.PI / 5;
const WIN_T0 = 1.18;
const WIN_T1 = 1.98;

export function kineticRig(t: SharedTextures, look: BotLook, tier: RigTier = "high"): Rig {
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);

  const plateMat = ceramic(new THREE.Color());
  const metal = silver(t, 2);
  // The core: light between the plates (crisp seams, no glow), and a dark glass sphere for the face.
  const seamMat = lamp(new THREE.Color());
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.955, 48, 32), seamMat));
  const PHI = WIN_PHI * 2 + 0.04;
  const TH = WIN_T1 - WIN_T0 + 0.06;
  const PH0 = Math.PI / 2 - PHI / 2;
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.962, 64, 24, PH0, PHI, WIN_T0 - 0.03, TH), darkGlass()));
  const face = faceMaterial({
    origin: [0.5, 0.5],
    size: [PHI * 0.967, TH * 0.967],
    gap: 0.25,
    eyeY: 0.02,
    scale: 1.05,
    mouthY: -0.22,
    smile: 0,
    scan: 0.5,
    sweep: 1,
  });
  const u = face.uniforms as FaceUniforms;
  u.uStyle.value = eyeIndex(look);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.967, 64, 24, PH0, PHI, WIN_T0 - 0.03, TH), face));

  // Bands of plates, pole to pole: thetas (latitude edges) and plates per band.
  const edges = [0, 0.5, WIN_T0, WIN_T1, 2.64, Math.PI];
  // The window band keeps ten plates in both tiers: its window is two of them.
  const per = tier === "high" ? [1, 7, 10, 10, 7, 1] : [1, 6, 10, 8, 6, 1];
  const GAP = 0.045;
  const bands: { group: THREE.Group; plates: { mesh: THREE.Mesh; dir: THREE.Vector3; seed: number }[]; spin: number }[] = [];
  for (let b = 0; b < edges.length - 1; b++) {
    const t0 = edges[b]!;
    const t1 = edges[b + 1]!;
    const n = per[b]!;
    const group = new THREE.Group();
    head.add(group);
    const polar = n === 1;
    const len = (Math.PI * 2) / n;
    const geo = polar
      ? new THREE.SphereGeometry(1, 32, 6, 0, Math.PI * 2, b === 0 ? 0 : t0 + GAP / 2, b === 0 ? t1 - GAP / 2 : Math.PI - t0 - GAP / 2)
      : new THREE.SphereGeometry(1, 12, 6, 0, len - GAP / Math.sin((t0 + t1) / 2), t0 + GAP / 2, t1 - t0 - GAP);
    geo.computeBoundingSphere();
    const centre = geo.boundingSphere!.center.clone();
    const plates: { mesh: THREE.Mesh; dir: THREE.Vector3; seed: number }[] = [];
    const isWindow = Math.abs(t0 - WIN_T0) < 1e-3;
    // Turn the band so two plates meet at the front: the window is exactly two plates wide.
    const a0 = Math.atan2(centre.x, centre.z);
    const phase = polar ? 0 : len / 2 - a0;
    for (let i = 0; i < n; i++) {
      const rotation = new THREE.Euler(0, i * len + phase, 0);
      const dir = centre.clone().applyEuler(rotation).normalize();
      // The window band leaves its front plates out: the face looks through there.
      if (isWindow && Math.abs(Math.atan2(dir.x, dir.z)) < WIN_PHI * 0.99) continue;
      const mesh = new THREE.Mesh(geo, plateMat);
      mesh.rotation.copy(rotation);
      // Plates shading their neighbours draw dark seams: the core's light shows there instead.
      mesh.userData.noShadow = true;
      group.add(mesh);
      plates.push({ mesh, dir, seed: i * 1.7 + b * 0.9 });
    }
    bands.push({ group, plates, spin: 0 });
  }
  // The window's silver frame: two lips above and below.
  for (const th of [WIN_T0, WIN_T1]) {
    const r = Math.sin(th) * 0.99;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 64, WIN_PHI * 2 - 0.04), metal);
    lip.rotation.x = Math.PI / 2;
    lip.rotation.z = Math.PI / 2 - WIN_PHI + 0.02;
    lip.position.y = Math.cos(th) * 0.99;
    head.add(lip);
  }

  const ring = listenRing(0.6, -1.25);
  root.add(ring.group);

  let burst = 0;
  let burstV = 0;
  const seamBase = new THREE.Color();
  const windowBand = edges.indexOf(WIN_T0);

  return {
    root,
    radius: 1.42,
    centerY: 0,
    update(f: RigFrame) {
      const { m } = f;
      const T = f.t;
      const dt = Math.max(f.dt, 1 / 240);
      pose(head, f, 0.95);
      [burst, burstV] = spring(burst, burstV, f.happy * 0.16, dt, 120, 9);
      // Bands counter-rotate while thinking (the window band stays put), drift slowly at rest.
      bands.forEach((b, i) => {
        if (i === windowBand) return;
        const dir = i % 2 ? 1 : -1;
        b.spin += dt * dir * (0.05 + m.think * 1.4 + m.energy * 0.1);
        b.group.rotation.y = b.spin;
      });
      const voice = f.voice;
      for (const b of bands)
        for (const p of b.plates) {
          const lat = p.dir.y;
          const wave = Math.sin(T * 1.6 - lat * 3 + p.seed * 0.3) * 0.012;
          const ripple = m.listen * (0.012 + voice * 0.05) * Math.max(0, Math.sin(T * 7 - lat * 6));
          const talk = m.speak * voice * 0.09 * (0.5 + 0.5 * Math.sin(p.seed * 2.3 + T * 11));
          const out = wave + ripple + talk + burst * (0.7 + 0.3 * Math.sin(p.seed * 5)) + m.hover * 0.012;
          p.mesh.position.copy(p.dir).multiplyScalar(out);
        }
      // Dark seams at rest; the core lights up with what the bot does.
      const lit = 0.12 + m.hover * 0.1 + m.energy * 0.45 + m.speak * voice * 0.9 + m.listen * voice * 0.6 + f.happy * 0.8;
      seamMat.color.copy(seamBase).multiplyScalar(lit);
      u.uTime.value = T;
      u.uLook.value.set(m.look[0], m.look[1]);
      u.uOpen.value = f.open;
      u.uSquint.value = 0.08 + m.squint + f.happy * 0.2;
      u.uHappy.value = f.happy;
      u.uVoice.value = f.voice;
      u.uThink.value = m.think;
      u.uListen.value = m.listen;
      u.uSpeak.value = m.speak;
      u.uHover.value = m.hover;
      ring.update(f);
    },
    setColors(c) {
      glaze(plateMat, c.primary);
      screenLight(c.second, u.uEye.value, 1.8);
      seamBase.copy(c.second);
      ring.setColor(c.second);
    },
    dispose() {
      disposeTree(root);
    },
  };
}
