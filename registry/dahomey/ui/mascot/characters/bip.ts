import type { MascotCharacter } from "../types";

/** Bip, a small robot: a rounded box with a screen face, ear discs and an antenna with a bead. */
const bip: MascotCharacter = {
  slug: "bip",
  name: "Bip",
  species: "Robot",
  color: "#d3dbe8",
  second: "#1c2230",
  material: "ceramic",
  face: { y: 0.02, eyeX: 0.18, eyeY: 0.04, eyeScale: 0.9, mouthY: -0.1, cheekX: 0.3, cheekY: -0.08, frontZ: 0.3, screen: true },
  paw: [0.54, -0.16, 0.16],
  sdf: /* glsl */ `
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float d = sdRoundBox(p - vec3(0.0, -0.06, 0.0), vec3(0.58, 0.50, 0.46), 0.28);
  // The screen sits a little inside its bezel.
  float screen = sdRoundBox(p - vec3(0.0, 0.0, 0.50), vec3(0.42, 0.29, 0.08), 0.15);
  d = smax(d, -screen, 0.025);
  // Ear discs.
  d = smin(d, sdRoundCone(ep, vec3(0.56, 0.0, 0.0), vec3(0.68, 0.0, 0.0), 0.15, 0.12), 0.04);
  // Antenna and its bead.
  d = smin(d, sdCapsule(p, vec3(0.0, 0.42, 0.0), vec3(0.0, 0.64, 0.0), 0.028), 0.04);
  d = min(d, sdSphere(p - vec3(0.0, 0.70, 0.0), 0.075));
  // Little feet.
  d = smin(d, sdRoundBox(ep - vec3(0.24, -0.63, 0.06), vec3(0.13, 0.05, 0.14), 0.05), 0.05);
  return d;
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float screen = (1.0 - smoothstep(-0.01, 0.01, sdBox2(p.xy - vec2(0.0, 0.0), vec2(0.40, 0.27), 0.14))) * smoothstep(0.3, 0.4, p.z);
  float bead = 1.0 - smoothstep(0.0, 0.02, length(p - vec3(0.0, 0.70, 0.0)) - 0.08);
  float ear = (1.0 - smoothstep(0.0, 0.03, length(ep.yz) - 0.08)) * smoothstep(0.6, 0.66, ep.x);
  // A panel seam around the middle.
  float seam = (1.0 - smoothstep(0.004, 0.012, abs(p.y + 0.38))) * (1.0 - screen);
  return vec4(ear * 0.6, seam * 0.5, max(screen, bead * 0.0), max(screen, bead));
}
`,
};

export default bip;
