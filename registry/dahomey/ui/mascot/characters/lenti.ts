import type { MascotCharacter } from "../types";

/** Lenti, a little tortoise: a big round head out of a domed shell of scutes, on stubby legs. */
const lenti: MascotCharacter = {
  slug: "lenti",
  name: "Lenti",
  species: "Tortue",
  color: "#93c47d",
  second: "#c27f45",
  material: "ceramic",
  face: { y: 0.12, eyeX: 0.13, eyeY: 0.04, eyeScale: 0.78, mouthY: -0.1, cheekX: 0.21, cheekY: -0.06, frontZ: 0.3 },
  paw: [0.4, -0.38, 0.32],
  bound: 1.45,
  sdf: /* glsl */ `
float lentiShell(vec3 p) {
  float dome = sdEllipsoid(p - vec3(0.0, -0.30, -0.10), vec3(0.70, 0.54, 0.58));
  return smax(dome, -(p.y + 0.44), 0.08);
}
float sdChar(vec3 p) {
  vec3 ep = vec3(abs(p.x), p.y, p.z);
  float d = lentiShell(p);
  // Head on a short neck, out at the front.
  float head = sdEllipsoid(p - vec3(0.0, 0.12, 0.38), vec3(0.32, 0.30, 0.29));
  head = smin(head, sdRoundCone(p, vec3(0.0, -0.22, 0.16), vec3(0.0, 0.02, 0.32), 0.16, 0.17), 0.08);
  d = smin(d, head, 0.06);
  // Four stubby legs.
  d = smin(d, sdRoundCone(ep, vec3(0.42, -0.46, 0.26), vec3(0.44, -0.62, 0.30), 0.12, 0.11), 0.05);
  d = smin(d, sdRoundCone(ep, vec3(0.48, -0.46, -0.36), vec3(0.50, -0.62, -0.36), 0.11, 0.10), 0.05);
  return d;
}
`,
  paint: /* glsl */ `
vec4 charPaint(vec3 p) {
  float onShell = 1.0 - smoothstep(-0.01, 0.015, lentiShell(p) - 0.004);
  // The shell's scutes: a jittered lattice, dark seams between plates.
  vec3 q = (p - vec3(0.0, -0.3, -0.1)) * 5.2;
  vec3 c = floor(q);
  float f1 = 9.0, f2 = 9.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 n = c + vec3(float(x), float(y), float(z));
    vec3 o = n + 0.5 + (hash33(n) - 0.5) * 0.55;
    float dd = length(q - o);
    if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd;
  }
  float seam = (1.0 - smoothstep(0.04, 0.11, f2 - f1)) * onShell;
  float rim = (1.0 - smoothstep(0.0, 0.04, p.y + 0.36)) * onShell;
  // A pale chin and toes on the green skin.
  float chin = (1.0 - smoothstep(0.0, 0.06, sdEllipsoid(p - vec3(0.0, -0.02, 0.5), vec3(0.2, 0.12, 0.14)))) * (1.0 - onShell);
  return vec4(max(chin * 0.6, rim * 0.45), seam * 0.8, onShell * (1.0 - rim * 0.5), onShell);
}
`,
};

export default lenti;
