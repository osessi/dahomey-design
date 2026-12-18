import type { MascotCharacter } from "../types";

/** Hulo, an owlet: a tall egg with ear tufts, folded wings, a heart-shaped face and amber eyes. */
const hulo: MascotCharacter = {
  slug: "hulo",
  name: "Hulo",
  species: "Hibou",
  color: "#9b6f55",
  second: "#ee8a4c",
  material: "felt",
  face: { y: 0.06, eyeX: 0.19, eyeY: 0.05, eyeScale: 1.3, mouthY: null, cheekX: 0.33, cheekY: -0.1, frontZ: 0.05, iris: true },
  paw: [0.46, -0.16, 0.16],
  sdf: /* glsl */ `
float huloWing(vec3 ep) {
  vec3 q = ep - vec3(0.50, -0.20, 0.02);
  q.xy = rot2(0.22) * q.xy;
  return sdEllipsoid(q, vec3(0.13, 0.33, 0.27));
}
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  vec3 b = p - vec3(0.0, -0.03, 0.0);
  b.x /= 1.0 + 0.08 * (1.0 - smoothstep(-0.6, 0.2, b.y));
  float d = sdEllipsoid(b, vec3(0.54, 0.66, 0.48));
  // Ear tufts.
  d = smin(d, sdRoundCone(ep, vec3(0.28, 0.46, 0.0), vec3(0.42, 0.72, -0.04), 0.12, 0.035), 0.08);
  // Folded wings.
  d = smin(d, huloWing(ep), 0.05);
  // The beak.
  d = smin(d, sdRoundCone(p, vec3(0.0, -0.02, 0.44), vec3(0.0, -0.11, 0.56), 0.06, 0.018), 0.03);
  // Toes.
  d = smin(d, sdEllipsoid(ep - vec3(0.15, -0.67, 0.28), vec3(0.10, 0.05, 0.09)), 0.05);
  return d;
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // A pale heart-shaped face disc around the eyes.
  vec2 fq = vec2(abs(p.x) - 0.17, p.y - 0.10);
  float disc = (1.0 - smoothstep(0.17, 0.21, length(fq * vec2(1.0, 1.08)))) * smoothstep(0.15, 0.3, p.z);
  // A pale belly with rows of small dark chevrons.
  float belly = (1.0 - smoothstep(0.0, 0.06, sdEllipsoid(p - vec3(0.0, -0.36, 0.36), vec3(0.30, 0.30, 0.16)))) * smoothstep(0.15, 0.35, p.z);
  vec2 c = vec2(p.x * 9.0 + floor(p.y * 9.0) * 0.5, p.y * 9.0);
  vec2 cf = fract(c) - 0.5;
  float chev = 1.0 - smoothstep(0.05, 0.12, abs(cf.y + abs(cf.x) * 0.6 - 0.1));
  chev *= 1.0 - smoothstep(0.32, 0.42, abs(cf.x));
  chev *= belly * smoothstep(-0.2, -0.3, p.y);
  // Darker wing feathers, with soft stripes.
  float wing = 1.0 - smoothstep(0.0, 0.02, huloWing(ep) - 0.01);
  float stripes = smoothstep(0.3, 0.7, sin(p.y * 34.0)) * wing;
  // Beak and toes in the second colour.
  float beak = 1.0 - smoothstep(0.0, 0.015, sdRoundCone(p, vec3(0.0, -0.02, 0.44), vec3(0.0, -0.11, 0.56), 0.065, 0.022));
  float toes = 1.0 - smoothstep(0.0, 0.02, sdEllipsoid(ep - vec3(0.15, -0.67, 0.28), vec3(0.11, 0.06, 0.10)));
  float tuft = smoothstep(0.55, 0.7, p.y);
  float light = max(disc, belly * 0.85);
  float dark = max(max(chev * 0.75, wing * (0.28 + 0.22 * stripes)), tuft * 0.35);
  return vec4(light * (1.0 - beak), dark * (1.0 - beak), max(beak, toes), max(beak, toes) * 0.9);
}
`,
};

export default hulo;
