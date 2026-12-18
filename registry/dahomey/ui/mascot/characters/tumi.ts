import type { MascotCharacter } from "../types";

/** Tumi, a baby elephant: a round head, wide soft ears and a short trunk curled up. */
const tumi: MascotCharacter = {
  slug: "tumi",
  name: "Tumi",
  species: "Éléphanteau",
  color: "#9fadc2",
  second: "#f2b7c2",
  material: "plush",
  face: { y: 0.0, eyeX: 0.215, eyeY: 0.11, eyeScale: 0.92, mouthY: null, cheekX: 0.33, cheekY: -0.1, frontZ: 0.02 },
  paw: [0.44, -0.24, 0.22],
  sdf: /* glsl */ `
const vec3 TA = vec3(0.0, -0.02, 0.42), TB = vec3(0.01, -0.24, 0.55), TC = vec3(0.10, -0.36, 0.60), TD = vec3(0.21, -0.30, 0.62);
/** The trunk: down from between the eyes, then curling up to one side. */
float tumiTrunk(vec3 p) {
  return min(min(sdRoundCone(p, TA, TB, 0.13, 0.095), sdRoundCone(p, TB, TC, 0.095, 0.08)), sdRoundCone(p, TC, TD, 0.08, 0.078));
}
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // Head and body in one round shape.
  vec3 b = p - vec3(0.0, -0.06, 0.0);
  b.x /= 1.0 + 0.08 * (1.0 - smoothstep(-0.5, 0.2, b.y));
  float d = sdEllipsoid(b, vec3(0.56, 0.60, 0.50));
  // Big ears: thin rounded discs turned a little forward.
  vec3 q = ep - vec3(0.56, 0.02, -0.06);
  q.xz = rot2(-0.55) * q.xz;
  q.xy = rot2(0.18) * q.xy;
  float ear = sdEllipsoid(q, vec3(0.30, 0.37, 0.065));
  d = smin(d, ear, 0.10);
  // The trunk: down from between the eyes, the tip curled up and forward.
  d = smin(d, tumiTrunk(p), 0.12);
  // Stubby front feet.
  d = smin(d, sdRoundCone(ep, vec3(0.22, -0.46, 0.24), vec3(0.23, -0.60, 0.28), 0.125, 0.115), 0.08);
  return d;
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // Pink inside the ears (their front faces).
  vec3 q = ep - vec3(0.56, 0.02, -0.06);
  q.xz = rot2(-0.55) * q.xz;
  q.xy = rot2(0.18) * q.xy;
  float inner = (1.0 - smoothstep(0.0, 0.04, sdEllipsoid(q - vec3(0.0, 0.0, 0.06), vec3(0.22, 0.29, 0.03)))) * smoothstep(-0.01, 0.03, q.z);
  // Light toenails on the feet, and a darker trunk tip.
  float nails = (1.0 - smoothstep(0.0, 0.025, length((ep - vec3(0.23, -0.63, 0.39)) * vec3(1.0, 1.5, 1.0)) - 0.07));
  float onTrunk = 1.0 - smoothstep(0.0, 0.03, tumiTrunk(p) - 0.004);
  float tip = 1.0 - smoothstep(0.0, 0.02, length(p - (TD + normalize(TD - TC) * 0.07)) - 0.04);
  // A few soft wrinkles across the lower trunk.
  float ridge = smoothstep(0.6, 0.95, sin(p.y * 70.0)) * onTrunk * smoothstep(-0.12, -0.2, p.y) * 0.16;
  return vec4(nails * 0.9, max(tip * 0.5, ridge), inner * 0.92, max(onTrunk * 0.45, inner * 0.35));
}
`,
};

export default tumi;
