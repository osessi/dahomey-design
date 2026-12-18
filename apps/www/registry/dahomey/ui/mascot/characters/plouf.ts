import type { MascotCharacter } from "../types";

/** Plouf, a baby hippo: wide and low, a big soft muzzle, eyes up on little bumps, tiny ears. */
const plouf: MascotCharacter = {
  slug: "plouf",
  name: "Plouf",
  species: "Hippopotame",
  color: "#a493d0",
  second: "#f3b3c2",
  material: "clay",
  face: { y: 0.0, eyeX: 0.22, eyeY: 0.3, eyeScale: 0.82, mouthY: -0.33, cheekX: 0.38, cheekY: -0.17, frontZ: 0.1 },
  paw: [0.52, -0.2, 0.2],
  sdf: /* glsl */ `
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float d = sdEllipsoid(p - vec3(0.0, -0.10, 0.0), vec3(0.68, 0.55, 0.52));
  // The big muzzle.
  d = smin(d, sdEllipsoid(p - vec3(0.0, -0.24, 0.36), vec3(0.46, 0.28, 0.27)), 0.12);
  // Eye bumps and tiny ears.
  d = smin(d, sdSphere(ep - vec3(0.22, 0.33, 0.16), 0.15), 0.08);
  d = smin(d, sdEllipsoid(ep - vec3(0.38, 0.44, -0.06), vec3(0.08, 0.09, 0.05)), 0.05);
  // Stubby feet.
  d = smin(d, sdEllipsoid(ep - vec3(0.30, -0.62, 0.24), vec3(0.14, 0.08, 0.13)), 0.06);
  return d;
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // A lighter muzzle with two nostrils on top.
  float muzzle = (1.0 - smoothstep(0.0, 0.06, sdEllipsoid(p - vec3(0.0, -0.24, 0.38), vec3(0.45, 0.27, 0.26)))) * smoothstep(0.2, 0.4, p.z);
  float nostril = 1.0 - smoothstep(0.0, 0.012, length((ep.xy - vec2(0.13, -0.06)) * vec2(1.0, 1.6)) - 0.028);
  nostril *= smoothstep(0.45, 0.55, p.z);
  // Pink inner ears and a light belly.
  float ear = (1.0 - smoothstep(0.0, 0.03, sdEllipsoid(ep - vec3(0.38, 0.44, -0.01), vec3(0.05, 0.06, 0.02)))) * smoothstep(-0.03, 0.0, p.z);
  float belly = (1.0 - smoothstep(0.0, 0.08, sdEllipsoid(p - vec3(0.0, -0.55, 0.38), vec3(0.32, 0.14, 0.14))));
  // A few freckles on the muzzle.
  float freckle = (1.0 - smoothstep(0.0, 0.008, length(ep.xy - vec2(0.24, -0.16)) - 0.012));
  freckle = max(freckle, 1.0 - smoothstep(0.0, 0.008, length(ep.xy - vec2(0.29, -0.2)) - 0.01));
  freckle *= smoothstep(0.3, 0.4, p.z);
  return vec4(max(muzzle * 0.55, belly * 0.5), max(nostril * 0.85, freckle * 0.45), ear * 0.9, muzzle * 0.35);
}
`,
};

export default plouf;
