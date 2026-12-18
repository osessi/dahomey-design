import type { MascotCharacter } from "../types";

/** Pango, a pangolin: a round body of overlapping scales, a soft pale face, a thick tail around its feet. */
const pango: MascotCharacter = {
  slug: "pango",
  name: "Pango",
  species: "Pangolin",
  color: "#b5895f",
  second: "#f2dfc6",
  material: "clay",
  face: { y: 0.0, eyeX: 0.17, eyeY: 0.1, eyeScale: 0.86, mouthY: -0.27, cheekX: 0.27, cheekY: -0.08, frontZ: 0.1 },
  paw: [0.42, -0.3, 0.26],
  sdf: /* glsl */ `
const vec3 PT0 = vec3(0.28, -0.52, -0.38), PT1 = vec3(0.66, -0.56, -0.08), PT2 = vec3(0.62, -0.58, 0.28), PT3 = vec3(0.38, -0.60, 0.46);
float pangoTail(vec3 p) {
  return min(min(sdRoundCone(p, PT0, PT1, 0.16, 0.14), sdRoundCone(p, PT1, PT2, 0.14, 0.11)), sdRoundCone(p, PT2, PT3, 0.11, 0.07));
}
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float d = sdEllipsoid(p - vec3(0.0, -0.06, -0.04), vec3(0.58, 0.62, 0.52));
  // A short pointed snout.
  d = smin(d, sdRoundCone(p, vec3(0.0, -0.06, 0.40), vec3(0.0, -0.13, 0.62), 0.14, 0.055), 0.08);
  // Little round ears and small hands held in front.
  d = smin(d, sdEllipsoid(ep - vec3(0.36, 0.36, 0.04), vec3(0.07, 0.07, 0.04)), 0.04);
  d = smin(d, sdEllipsoid(ep - vec3(0.17, -0.38, 0.44), vec3(0.08, 0.07, 0.07)), 0.05);
  return smin(d, pangoTail(p), 0.05);
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // Pale fluffy face and belly (no scales there).
  float face = (1.0 - smoothstep(0.0, 0.07, sdEllipsoid(p - vec3(0.0, -0.02, 0.36), vec3(0.32, 0.30, 0.22)))) * smoothstep(0.1, 0.3, p.z);
  float belly = (1.0 - smoothstep(0.0, 0.07, sdEllipsoid(p - vec3(0.0, -0.42, 0.40), vec3(0.24, 0.22, 0.14))));
  float snout = 1.0 - smoothstep(0.0, 0.02, sdRoundCone(p, vec3(0.0, -0.06, 0.40), vec3(0.0, -0.13, 0.62), 0.15, 0.06));
  float pale = max(max(face, belly), snout);
  float nose = 1.0 - smoothstep(0.0, 0.01, length(p - vec3(0.0, -0.13, 0.68)) - 0.018);
  // Shingled scales: rows that alternate, each darker at its lower edge.
  float onTail = 1.0 - smoothstep(0.0, 0.03, pangoTail(p) - 0.005);
  vec2 s = vec2(atan(p.x, -p.z) * 2.6, p.y * 7.0 + length(p.xz) * 1.5);
  s.x += floor(s.y) * 0.5;
  vec2 g = fract(s) - vec2(0.5, 0.0);
  float edge = smoothstep(0.55, 0.95, g.y + abs(g.x) * 0.5);
  float sideLine = 1.0 - smoothstep(0.0, 0.08, 0.5 - abs(g.x));
  float scales = max(edge * 0.7, sideLine * 0.45) * (1.0 - pale);
  float claws = (1.0 - smoothstep(0.0, 0.02, length(ep - vec3(0.17, -0.42, 0.51)) - 0.03));
  return vec4(0.0, max(max(scales, nose * 0.9), claws * 0.35), pale * (1.0 - nose), max((1.0 - pale) * 0.8, snout * 0.75));
}
`,
};

export default pango;
