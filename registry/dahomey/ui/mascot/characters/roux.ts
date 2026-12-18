import type { MascotCharacter } from "../types";

/** Roux, a fox cub: tall pointed ears, a white mask, dark socks and a big white-tipped tail. */
const roux: MascotCharacter = {
  slug: "roux",
  name: "Roux",
  species: "Renard",
  color: "#e2733a",
  second: "#fbf1e4",
  material: "plush",
  face: { y: -0.02, eyeX: 0.19, eyeY: 0.07, eyeScale: 0.9, mouthY: -0.19, cheekX: 0.3, cheekY: -0.1, frontZ: 0.05, nose: true },
  paw: [0.46, -0.2, 0.2],
  sdf: /* glsl */ `
const vec3 RT0 = vec3(0.30, -0.56, -0.34), RT1 = vec3(0.66, -0.46, -0.20), RT2 = vec3(0.74, -0.14, -0.06);
float rouxTail(vec3 p) {
  return smin(sdRoundCone(p, RT0, RT1, 0.12, 0.19), sdRoundCone(p, RT1, RT2, 0.19, 0.09), 0.06);
}
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  vec3 b = p - vec3(0.0, -0.06, 0.0);
  b.x /= 1.0 + 0.10 * (1.0 - smoothstep(-0.45, 0.3, b.y));
  float d = sdEllipsoid(b, vec3(0.58, 0.62, 0.50));
  // Tall pointed ears.
  d = smin(d, sdRoundCone(ep, vec3(0.26, 0.38, 0.0), vec3(0.42, 0.72, -0.02), 0.16, 0.035), 0.08);
  // A small pointed muzzle.
  d = smin(d, sdEllipsoid(p - vec3(0.0, -0.15, 0.42), vec3(0.17, 0.12, 0.13)), 0.12);
  // Front paws.
  d = smin(d, sdEllipsoid(ep - vec3(0.21, -0.64, 0.30), vec3(0.12, 0.08, 0.11)), 0.07);
  return smin(d, rouxTail(p), 0.05);
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // The white mask: cheeks and muzzle, and a white chest.
  vec2 m = vec2(ep.x, p.y + 0.12);
  float mask = (1.0 - smoothstep(0.0, 0.04, length(m * vec2(0.85, 1.25)) - 0.30 + max(0.0, p.y + 0.02) * 1.6)) * smoothstep(0.15, 0.3, p.z);
  float chest = (1.0 - smoothstep(0.0, 0.07, sdEllipsoid(p - vec3(0.0, -0.48, 0.38), vec3(0.22, 0.2, 0.14))));
  float onTail = 1.0 - smoothstep(0.0, 0.03, rouxTail(p) - 0.005);
  float tailTip = smoothstep(0.18, 0.08, length(p - RT2)) * onTail;
  float inner = (1.0 - smoothstep(0.0, 0.03, sdRoundCone(ep, vec3(0.28, 0.42, 0.10), vec3(0.40, 0.64, 0.06), 0.08, 0.02))) * smoothstep(0.02, 0.08, p.z);
  // Dark ear tips and dark socks.
  float earTip = smoothstep(0.58, 0.66, p.y) * (1.0 - smoothstep(0.0, 0.03, sdRoundCone(ep, vec3(0.26, 0.38, 0.0), vec3(0.42, 0.72, -0.02), 0.17, 0.045)));
  float socks = 1.0 - smoothstep(-0.56, -0.5, p.y + max(0.0, -p.z) * 2.0);
  socks *= 1.0 - onTail;
  float white = max(max(mask, chest), max(tailTip, inner * 0.8));
  return vec4(0.0, max(earTip * 0.85, socks * 0.7) * (1.0 - white), white, mask * 0.2);
}
`,
};

export default roux;
