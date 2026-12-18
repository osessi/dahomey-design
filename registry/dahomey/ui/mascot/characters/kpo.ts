import type { MascotCharacter } from "../types";

/** Kpo, a leopard cub: the royal emblem of Dahomey, round, sitting, its tail wrapped around its paws. */
const kpo: MascotCharacter = {
  slug: "kpo",
  name: "Kpo",
  species: "Léopard",
  color: "#d9843a",
  second: "#f7ead6",
  material: "plush",
  face: { y: 0.0, eyeX: 0.2, eyeY: 0.07, eyeScale: 0.96, mouthY: -0.175, cheekX: 0.33, cheekY: -0.1, frontZ: 0.02, nose: true },
  paw: [0.48, -0.2, 0.2],
  sdf: /* glsl */ `
const vec3 KT0 = vec3(-0.22, -0.54, -0.40), KT1 = vec3(-0.62, -0.60, -0.18), KT2 = vec3(-0.68, -0.62, 0.18), KT3 = vec3(-0.47, -0.61, 0.44);
float kpoTail(vec3 p) {
  return min(min(sdRoundCone(p, KT0, KT1, 0.08, 0.075), sdRoundCone(p, KT1, KT2, 0.075, 0.07)), sdRoundCone(p, KT2, KT3, 0.07, 0.075));
}
float sdChar(vec3 p) {
  // A pear-shaped sitting body, wider at the bottom.
  vec3 b = p - vec3(0.0, -0.04, 0.0);
  b.x /= 1.0 + 0.12 * (1.0 - smoothstep(-0.45, 0.30, b.y));
  float d = sdEllipsoid(b, vec3(0.64, 0.62, 0.52));
  // Round ears, set wide.
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  d = smin(d, sdEllipsoid(ep - vec3(0.41, 0.45, -0.04), vec3(0.165, 0.16, 0.10)), 0.09);
  // The muzzle.
  d = smin(d, sdEllipsoid(p - vec3(0.0, -0.135, 0.42), vec3(0.22, 0.15, 0.13)), 0.12);
  // Front paws.
  d = smin(d, sdEllipsoid(ep - vec3(0.23, -0.62, 0.33), vec3(0.14, 0.085, 0.12)), 0.08);
  return smin(d, kpoTail(p), 0.05);
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // Cream muzzle, chest and inner ears.
  float muzzle = 1.0 - smoothstep(0.0, 0.05, sdEllipsoid(p - vec3(0.0, -0.145, 0.44), vec3(0.24, 0.165, 0.16)));
  float chest = (1.0 - smoothstep(0.0, 0.08, sdEllipsoid(p - vec3(0.0, -0.50, 0.42), vec3(0.28, 0.24, 0.18)))) * smoothstep(0.2, 0.4, p.z);
  float inner = (1.0 - smoothstep(0.0, 0.05, sdEllipsoid(ep - vec3(0.41, 0.44, 0.04), vec3(0.10, 0.10, 0.06)))) * smoothstep(0.0, 0.06, p.z);
  float cream = max(max(muzzle, chest), inner * 0.9);
  cream = max(cream, (1.0 - smoothstep(0.0, 0.04, sdEllipsoid(ep - vec3(0.23, -0.62, 0.36), vec3(0.12, 0.07, 0.10)))) * 0.9);
  // Rosettes: thick rings broken by two gaps around a deeper tawny centre, on a jittered lattice.
  vec3 q = p * 4.6 + vec3(0.0, 0.4, 0.0);
  vec3 c = floor(q), best = vec3(0.0);
  float bd = 9.0, bid = 0.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 n = c + vec3(float(x), float(y), float(z));
    vec3 h = hash33(n);
    vec3 o = n + 0.5 + (h - 0.5) * 0.6;
    float dd = length(q - o);
    if (dd < bd) { bd = dd; best = q - o; bid = h.y; }
  }
  float ang = atan(best.y, best.x + best.z * 0.7);
  float gaps = smoothstep(-0.75, -0.35, sin(ang * 2.0 + bid * 6.28));
  float ring = smoothstep(0.13, 0.17, bd) * (1.0 - smoothstep(0.29, 0.33, bd)) * gaps;
  float centre = (1.0 - smoothstep(0.13, 0.17, bd)) * 0.22;
  // Small solid spots on the head instead of rosettes.
  float dotS = 1.0 - smoothstep(0.16, 0.21, cells(p * 7.0, 0.8).x);
  float faceZone = (1.0 - smoothstep(0.30, 0.38, length((p.xy - vec2(0.0, -0.02)) * vec2(1.0, 1.25)))) * smoothstep(0.12, 0.32, p.z);
  float head = smoothstep(0.16, 0.32, p.y);
  float body = max(ring, centre);
  float spots = mix(body, dotS * 0.95, head) * (1.0 - faceZone) * (1.0 - cream);
  // A ringed tail ending in a dark tip.
  float onTail = 1.0 - smoothstep(0.0, 0.03, kpoTail(p) - 0.005);
  float tip = 0.0;
  float bands = smoothstep(0.2, 0.6, sin(length(p - KT3) * 30.0)) * onTail * smoothstep(0.1, 0.16, length(p - KT3)) * (1.0 - smoothstep(0.3, 0.45, length(p - KT3)));
  float dark = max(max(spots * 0.9, bands * 0.85), tip * 0.92);
  // Short velvet fur on the muzzle and the tail, so their shapes read.
  float paws = 1.0 - smoothstep(0.0, 0.04, sdEllipsoid(ep - vec3(0.23, -0.62, 0.33), vec3(0.15, 0.095, 0.13)));
  float bare = max(max(muzzle * 0.82, onTail * 0.25), paws * 0.55);
  return vec4(0.0, mix(dark, dark * (1.0 - onTail) + max(bands * 0.85, tip * 0.92) * onTail, onTail), cream, bare);
}
`,
};

export default kpo;
