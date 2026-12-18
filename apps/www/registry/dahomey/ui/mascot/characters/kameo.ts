import type { MascotCharacter } from "../types";

/** Kaméo, a chameleon: a crested head, turret eyes, a spiral tail; its stripes drift slowly. */
const kameo: MascotCharacter = {
  slug: "kameo",
  name: "Kaméo",
  species: "Caméléon",
  color: "#58b97e",
  second: "#d7ee9a",
  material: "ceramic",
  face: { y: 0.0, eyeX: 0.34, eyeY: 0.1, eyeScale: 0.74, mouthY: -0.17, cheekX: 0.3, cheekY: -0.08, frontZ: 0.15 },
  paw: [0.4, -0.34, 0.22],
  sdf: /* glsl */ `
float kameoTail(vec3 p) {
  vec3 q = p - vec3(-0.58, -0.38, -0.12);
  float ring = sdTorus(vec3(q.x, q.z, q.y), vec2(0.15, 0.058));
  float root = sdRoundCone(p, vec3(-0.30, -0.50, -0.20), vec3(-0.56, -0.53, -0.14), 0.09, 0.06);
  return smin(ring, root, 0.05);
}
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float d = sdEllipsoid(p - vec3(0.0, -0.10, 0.0), vec3(0.56, 0.56, 0.50));
  // The casque: a crest along the top of the head.
  vec3 c = p - vec3(0.0, 0.36, -0.08);
  c.yz = rot2(-0.35) * c.yz;
  d = smin(d, sdEllipsoid(c, vec3(0.15, 0.24, 0.38)), 0.12);
  // Turret eyes.
  d = smin(d, sdSphere(ep - vec3(0.34, 0.10, 0.30), 0.2), 0.05);
  // Gripping feet.
  d = smin(d, sdEllipsoid(ep - vec3(0.24, -0.62, 0.26), vec3(0.12, 0.07, 0.11)), 0.05);
  return smin(d, kameoTail(p), 0.05);
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  // Soft bands drifting around the body, a pale belly line and a pale crest edge.
  float bands = smoothstep(0.35, 0.85, sin(p.x * 7.0 + p.y * 3.0 - uTime * 0.6)) * (1.0 - smoothstep(0.3, 0.45, p.z));
  float belly = (1.0 - smoothstep(0.0, 0.06, sdEllipsoid(p - vec3(0.0, -0.42, 0.38), vec3(0.26, 0.20, 0.14))));
  float crest = smoothstep(0.62, 0.7, p.y + max(0.0, -p.z) * 0.4);
  // Rings around the turrets, dots along the sides.
  // Turret eyes: concentric scaly rings around each eye.
  float turret = 1.0 - smoothstep(0.0, 0.02, abs(length(ep - vec3(0.34, 0.10, 0.30)) - 0.2) - 0.006);
  float er = length(ep.xy - vec2(0.34, 0.10));
  float lid = smoothstep(0.085, 0.1, er) * turret * smoothstep(0.2, 0.6, sin(er * 90.0));
  float dots = (1.0 - smoothstep(0.08, 0.13, cells(p * 8.0, 0.8).x)) * smoothstep(0.1, -0.2, p.z);
  float onTail = 1.0 - smoothstep(0.0, 0.03, kameoTail(p) - 0.004);
  float tailBands = smoothstep(0.3, 0.7, sin(atan(p.y + 0.38, p.x + 0.58) * 5.0)) * onTail;
  return vec4(bands * 0.55, max(max(dots * 0.5, tailBands * 0.4), lid * 0.35), max(belly, crest * 0.8), 0.0);
}
`,
};

export default kameo;
