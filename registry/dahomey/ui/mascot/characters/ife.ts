import type { MascotCharacter } from "../types";

/**
 * Ifè, a little orb of Ifa: a floating sphere with two capsule sprouts, the marks of a Fa sign
 * (Gbe Meji, all single marks) across its front.
 */
const ife: MascotCharacter = {
  slug: "ife",
  name: "Ifè",
  species: "Orbe d'Ifa",
  color: "#6f60e6",
  second: "#efeaff",
  material: "ceramic",
  face: { y: 0.1, eyeX: 0.19, eyeY: 0.04, eyeScale: 0.92, mouthY: -0.1, cheekX: 0.31, cheekY: -0.06, frontZ: 0.1 },
  paw: [0.5, -0.12, 0.2],
  sdf: /* glsl */ `
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float d = sdSphere(p - vec3(0.0, -0.02, 0.0), 0.6);
  // Two capsule sprouts, leaning out.
  d = smin(d, sdCapsule(ep, vec3(0.12, 0.50, 0.0), vec3(0.24, 0.72, -0.02), 0.06), 0.06);
  return d;
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float sprout = smoothstep(0.55, 0.62, p.y);
  // Gbe Meji: two columns of four single marks, small capsules on the lower front.
  vec2 q = vec2(ep.x - 0.09, p.y + 0.35);
  float row = clamp(floor(q.y / 0.075 + 0.5), -1.0, 2.0);
  vec2 c = vec2(q.x, q.y - row * 0.075);
  float mark = 1.0 - smoothstep(0.0, 0.008, sdBox2(c, vec2(0.022, 0.012), 0.012));
  mark *= smoothstep(0.35, 0.45, p.z);
  return vec4(0.0, mark * 0.0, max(sprout, mark), max(sprout * 0.9, mark));
}
`,
};

export default ife;
