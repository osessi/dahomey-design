import type { MascotCharacter } from "../types";

/*
 * Munch the cat — from Hairline Mascots, Free Starter (@hairline/mascot), https://hairlineui.com/mascots
 * MIT License · Copyright (c) Hairline UI · https://opensource.org/licenses/MIT
 * Changes: the cat's shape and inner ears as a character of the Dahomey mascot engine.
 */

const munch: MascotCharacter = {
  slug: "munch",
  name: "Munch",
  species: "Chat",
  color: "#f26e7a",
  second: "#ffd3d8",
  material: "plush",
  face: { y: -0.05, eyeX: 0.21, eyeY: 0.045, eyeScale: 1, mouthY: -0.115, cheekX: 0.34, cheekY: -0.09, frontZ: 0.02 },
  paw: [0.5, -0.3, 0.2],
  sdf: /* glsl */ `
float earLift() { return uMood == 4 ? -0.035 : 0.0; }
float sdChar(vec3 p) {
  vec3 b = p - vec3(0.0, -0.07, 0.0);
  b.x /= (1.0 + 0.10 * (1.0 - smoothstep(-0.38, 0.32, b.y)));
  float dBody = sdEllipsoid(b, vec3(0.71, 0.64, 0.53));
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float dEar = sdRoundCone(ep, vec3(0.33, 0.30, 0.02), vec3(0.46, 0.61 + earLift(), -0.01), 0.255, 0.135);
  return smin(dBody, dEar, 0.16);
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float dInner = sdRoundCone(ep, vec3(0.36, 0.34, 0.23), vec3(0.44, 0.54 + earLift(), 0.17), 0.11, 0.05);
  float inner = (1.0 - smoothstep(-0.02, 0.11, dInner)) * smoothstep(0.05, 0.18, ep.z);
  return vec4(inner * 0.58, 0.0, 0.0, 0.0);
}
`,
};

export default munch;
