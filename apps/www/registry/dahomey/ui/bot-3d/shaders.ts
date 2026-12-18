/*
 * The orb head and the almond eyes follow the Ifa orb, github.com/osessi/ifa
 * apps/desktop/src/orb/shaders.ts. Copyright 2026 Sêssi (github.com/osessi)
 * Licensed under the Apache License, Version 2.0: http://www.apache.org/licenses/LICENSE-2.0
 */

/** Signed distances and analytic anti-aliasing shared by the face and the orb head. */
const SDF = /* glsl */ `
float fill(float d) { return clamp(0.5 - d / max(fwidth(d), 1e-5), 0.0, 1.0); }
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// Arc symmetric about +y, aperture sc = (sin, cos), radius ra, half thickness rb.
float sdArc(vec2 p, vec2 sc, float ra, float rb) {
  p.x = abs(p.x);
  return ((sc.y * p.x > sc.x * p.y) ? length(p - sc * ra) : abs(length(p) - ra)) - rb;
}
float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
// The Ifa almond: lids at 'open', smiling lower lid by 'squint'. Eye width 0.32.
float almond(vec2 p, float open, float squint) {
  vec2 r = vec2(0.161, max(0.100 * open, 0.008));
  float d = (length(p / r) - 1.0) * min(r.x, r.y);
  float lid = -r.y + squint * r.y * 1.5 * (1.0 - clamp((p.x * p.x) / (r.x * r.x), 0.0, 1.0));
  return max(d, lid - p.y);
}
// One eye in a style: 0 Ifa almond, 1 round, 2 vertical pill, 3 visor band (drawn once, centred),
// 4 small dot, 5 square pixel block, 6 camera lens (drawn once, centred).
float eyeSdf(vec2 p, float open, float squint, int style) {
  if (style == 0) return almond(p, open, squint);
  if (style == 2) {
    vec2 b = vec2(0.062, max(0.125 * open, 0.008));
    return sdRoundBox(p, b, min(b.x, b.y));
  }
  if (style == 4) {
    vec2 b = vec2(0.062, max(0.062 * open, 0.008));
    return sdRoundBox(p, b, b.y);
  }
  if (style == 5) {
    vec2 b = vec2(0.1, max(0.1 * open, 0.012));
    float d = sdRoundBox(p, b, 0.012);
    float lid = -b.y + squint * b.y * 0.9 * step(abs(p.x), b.x * 0.55);
    return max(d, lid - p.y);
  }
  if (style == 6) {
    // A ring and its aperture; the lids close over both.
    float ring = abs(length(p) - 0.15) - 0.024;
    float core = length(p) - 0.062;
    return max(min(ring, core), abs(p.y) - max(0.175 * open, 0.006));
  }
  float h = style == 3 ? 0.072 : 0.118;
  vec2 b = vec2(style == 3 ? 0.47 : 0.118, max(h * open, 0.008));
  float d = sdRoundBox(p, b, min(h, b.y));
  float lid = -b.y + squint * b.y * 1.2 * (1.0 - clamp((p.x * p.x) / (b.x * b.x), 0.0, 1.0));
  return max(d, lid - p.y);
}
`;

export const FACE_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * The light of a screen face, drawn additively over dark glass: two almond eyes (blink, gaze,
 * smile, happy arcs after a click) and a mouth row that changes with the state: a small smile
 * at rest, three dots while thinking, level bars while listening, a waveform while speaking.
 */
export const FACE_FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform vec3 uEye;
uniform vec2 uLook, uOrigin, uSize;
uniform float uOpen, uSquint, uHappy, uVoice, uThink, uListen, uSpeak, uTime, uHover;
uniform float uGap, uEyeY, uScale, uMouthY, uSmile, uScan, uSweep;
uniform int uStyle;
${SDF}

float eyeCover(vec2 p, vec2 c, float open) {
  vec2 q = (p - c) / uScale;
  float e = fill(eyeSdf(q, open, uSquint, uStyle) * uScale) * (1.0 - uHappy);
  float h = fill(sdArc(q - vec2(0.0, -0.06), vec2(0.891, 0.454), 0.135, 0.026) * uScale) * uHappy;
  return max(e, h);
}

void main() {
  vec2 p = (vUv - uOrigin) * uSize;
  vec2 look = uLook * vec2(0.075, 0.05) * uScale;
  float open = uOpen * (1.0 + 0.1 * uHover);
  float eyes = max(eyeCover(p, vec2(-uGap, uEyeY) + look, open), eyeCover(p, vec2(uGap, uEyeY) + look, open));
  if (uStyle == 3 || uStyle == 6) {
    // The visor band and the lens are one light across both eyes; happy arcs still come in pairs.
    vec2 q = (p - vec2(0.0, uEyeY) - look) / uScale;
    float band = fill(eyeSdf(q, open, uSquint, uStyle) * uScale) * (1.0 - uHappy);
    float h = max(eyeCover(p, vec2(-uGap, uEyeY) + look, open), eyeCover(p, vec2(uGap, uEyeY) + look, open));
    eyes = max(band, h * uHappy);
  }
  // The eyes are brighter at the top: the light of a curved screen, not a flat sticker.
  float shade = mix(0.72, 1.0, smoothstep(uEyeY - 0.12 * uScale, uEyeY + 0.1 * uScale, p.y - look.y));

  // Mouth row.
  vec2 m = p - vec2(look.x * 0.6, uMouthY + look.y * 0.4);
  float s = uScale;
  float rest = 1.0 - max(uThink, max(uListen, uSpeak));
  float smile = fill(sdArc(vec2(m.x, -m.y - 0.07 * s), vec2(0.78, 0.62), 0.09 * s, 0.014 * s)) * rest * uSmile;
  float dots = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float hop = max(0.0, sin(uTime * 6.0 - fi * 0.9)) * 0.035 * s;
    dots = max(dots, fill(length(m - vec2((fi - 1.0) * 0.07 * s, hop)) - 0.019 * s));
  }
  dots *= uThink;
  float bars = 0.0;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float lvl = 0.25 + 0.75 * abs(sin(uTime * (5.0 + fi * 1.7) + fi * 2.1));
    float h = (0.012 + uVoice * 0.07 * lvl * (1.0 - abs(fi - 2.0) * 0.18)) * s;
    bars = max(bars, fill(sdRoundBox(m - vec2((fi - 2.0) * 0.05 * s, 0.0), vec2(0.0115 * s, h), 0.0115 * s)));
  }
  bars *= uListen;
  float w = 0.17 * s;
  float env = 1.0 - smoothstep(0.0, 1.0, abs(m.x) / w);
  float wave = sin(m.x / s * 46.0 - uTime * 11.0) * 0.6 + sin(m.x / s * 23.0 + uTime * 7.0) * 0.4;
  float dy = m.y - wave * uVoice * 0.05 * s * env;
  float talk = fill(max(abs(dy) - 0.011 * s, abs(m.x) - w)) * uSpeak;

  float a = max(max(eyes * shade, smile * 0.85), max(dots, max(bars, talk)));
  // Thinking on a visor: a thin bar sweeping across, behind the eyes.
  if (uSweep > 0.0) {
    float x = sin(uTime * 2.2) * uSize.x * 0.42;
    float bar = fill(abs(p.x - x) - 0.008 * s) * (1.0 - smoothstep(0.1 * s, 0.26 * s, abs(p.y - uEyeY)));
    a = max(a, bar * uThink * uSweep * 0.45);
  }
  // Pixel eyes sit on an LED matrix: dark gaps between cells, faded out when cells get tiny.
  if (uStyle == 5) {
    vec2 cell = p / (0.034 * s);
    vec2 g = abs(fract(cell) - 0.5);
    float gap = smoothstep(0.5, 0.36, max(g.x, g.y));
    a *= mix(0.35 + 0.65 * gap, 1.0, smoothstep(0.12, 0.3, fwidth(cell.x)));
  }
  // Fine scanlines: the face is light on a display.
  a *= mix(1.0, 0.93 + 0.07 * sin(gl_FragCoord.y * 1.6), uScan);
  gl_FragColor = vec4(uEye * a, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Shader defines per quality tier of the orb head. */
export const ORB_TIERS = {
  high: { STEPS: 22, OCT: 4, OCT2: 3 },
  low: { STEPS: 12, OCT: 3, OCT2: 2 },
} as const;

export const ORB_HEAD_VERTEX = /* glsl */ `
uniform float uTime, uVoice, uWob;
varying vec3 vObj;
varying vec3 vWorldPos;
varying vec3 vWorldN;
void main() {
  // The Ifa living contour: low waves whose size follows the voice.
  float ang = atan(position.y, position.x);
  float wob = uWob * ((0.006 + 0.02 * uVoice) * sin(ang * 3.0 + uTime * 1.6)
            + (0.004 + 0.012 * uVoice) * sin(ang * 4.0 - uTime * 2.1 + 1.3));
  vec3 p = position * (1.0 + wob * (1.0 - abs(normal.z) * 0.5));
  vObj = normalize(position);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorldPos = wp.xyz;
  vWorldN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

/**
 * The orb head: the Ifa glass sphere in real 3D. The nebula is raymarched in the sphere's own
 * space (it turns with the head), the eyes sit on its front, and the glass (fresnel, a studio
 * softbox reflection, speculars) is lit in world space.
 */
export const ORB_HEAD_FRAGMENT = /* glsl */ `
precision highp sampler3D;
uniform sampler3D uNoise;
uniform vec3 uObjCam, uA1, uA2, uTone, uWhite, uPupil;
uniform float uTime, uSpin, uEnergy, uToneAmt, uIris, uMarks, uMarkAngle, uOpen, uSquint, uHappy, uHover;
uniform int uStyle;
uniform vec2 uLook;
varying vec3 vObj;
varying vec3 vWorldPos;
varying vec3 vWorldN;
${SDF}

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 p) { return texture(uNoise, p * (1.0 / 16.0)).r; }
const mat3 OCTAVE = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
float fbm(vec3 p, int octaves) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    if (i >= octaves) break;
    s += a * noise(p);
    p = OCTAVE * p * 2.03;
    a *= 0.5;
  }
  return s;
}
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }

void eye(inout vec3 col, vec2 q, vec2 c, float front) {
  float zz = sqrt(max(0.05, 1.0 - dot(c, c)));
  float fore = max(0.55, zz);
  vec2 d = length(c) > 0.01 ? normalize(c) : vec2(1.0, 0.0);
  vec2 p = q - c;
  vec2 t = vec2(-d.y, d.x);
  vec2 local = d * (dot(p, d) / fore) + t * dot(p, t);
  float open = uOpen * (1.0 + 0.08 * uHover);
  float white = fill(eyeSdf(local, open, uSquint, uStyle)) * (1.0 - uHappy) * front;
  vec2 lp = local - uLook * vec2(0.04, 0.026);
  // Iris and pupil fit the almond and the round eye only.
  float irisOn = uIris * smoothstep(0.35, 0.6, open) * (uStyle < 2 ? 1.0 : 0.0);
  float iris = fill(length(lp) - 0.078) * irisOn;
  float pupil = fill(length(lp) - 0.041 * min(1.0, open * 1.4)) * irisOn;
  vec3 e = uWhite;
  e = mix(e, uTone * mix(0.45, 1.05, smoothstep(0.035, 0.078, length(lp))), iris);
  e = mix(e, uPupil, pupil);
  if (uMarks > 0.001) {
    float a = atan(lp.y, lp.x) - uMarkAngle;
    float k = floor(a / 1.5707963 + 0.5) * 1.5707963 + uMarkAngle;
    vec2 dir = vec2(cos(k), sin(k));
    float m = fill(sdSegment(lp, dir * 0.058, dir * 0.072) - 0.0055);
    e = mix(e, uPupil, m * uMarks * irisOn);
  }
  float glint = fill(length(lp - vec2(-0.017, 0.021)) - 0.013) * smoothstep(0.3, 0.6, open) * irisOn;
  e = mix(e, uWhite * 1.05, glint);
  e *= mix(1.0, 0.8, smoothstep(-0.02, 0.09 * open, local.y));
  col = mix(col, e, white);
  if (uHappy > 0.001) {
    vec2 hp = q - c - vec2(0.0, -0.05);
    hp = vec2(hp.x / fore, hp.y);
    float arc = fill(sdArc(hp, vec2(0.891, 0.454), 0.135, 0.024)) * front;
    col = mix(col, uWhite, arc * uHappy);
  }
}

void main() {
  vec3 n = normalize(vObj);
  vec3 rd = normalize(n - uObjCam);
  float tExit = max(0.0, -2.0 * dot(n, rd));
  mat3 R = rotY(uSpin) * rotX(0.25 + sin(uTime * 0.21) * 0.08);

  vec3 a1 = uA1, a2 = uA2;
  vec3 col = vec3(0.0);
  float trans = 1.0;
  float jitter = hash3(vec3(gl_FragCoord.xy, 1.0));
  for (int i = 0; i < STEPS; i++) {
    float k = (float(i) + jitter) / float(STEPS);
    vec3 pos = R * (n + rd * tExit * k);
    float d = fbm(pos * 2.1 + vec3(0.0, uTime * 0.035, 0.0), OCT);
    float d2 = fbm(pos * 3.7 - vec3(uTime * 0.045, 0.0, 0.0), OCT2);
    float dens = smoothstep(0.46, 0.88, d) * 0.55 + smoothstep(0.60, 0.92, d2) * 0.35;
    vec3 c = mix(a1, a2, smoothstep(0.40, 0.90, d2)) * (1.25 + uEnergy * 0.8)
           + vec3(0.92, 0.94, 1.0) * smoothstep(0.80, 0.97, d) * 0.9;
    c = mix(c, uTone * 1.5, uToneAmt * smoothstep(0.55, 0.9, d2) * 0.5);
    vec3 spos = R * (n + rd * tExit * ((float(i) + 0.5) / float(STEPS)));
    vec3 cell = floor(spos * 26.0);
    float star = step(0.9965, hash3(cell)) * smoothstep(0.30, 0.0, length(fract(spos * 26.0) - 0.5));
    float twinkle = 0.6 + 0.4 * sin(uTime * 3.0 + hash3(cell) * 30.0);
    col += trans * (c * dens * (2.2 / float(STEPS)) + vec3(1.4) * star * twinkle * (1.0 + uEnergy));
    trans *= 1.0 - dens * (2.0 / float(STEPS));
  }
  col += vec3(0.010, 0.010, 0.018);

  // Eyes on the front of the sphere, in its own space: they turn with the head.
  float front = smoothstep(0.0, 0.25, n.z);
  vec2 shift = uLook * vec2(0.09, 0.07);
  if (uStyle == 3) {
    eye(col, n.xy, vec2(0.0, 0.05) + shift, front);
  } else {
    eye(col, n.xy, vec2(-0.26, 0.05) + shift, front);
    eye(col, n.xy, vec2(0.26, 0.05) + shift, front);
  }

  // Glass, lit as the Ifa orb: in view space, so the light stays put while the head turns.
  vec3 N = normalize(vWorldN);
  vec3 Nv = normalize((viewMatrix * vec4(N, 0.0)).xyz);
  float r = length(Nv.xy);
  float f = 1.0 - max(Nv.z, 0.0);
  vec3 toned = mix(a1, uTone, uToneAmt * 0.55);
  col += vec3(pow(f, 2.2), pow(f, 2.6), pow(f, 3.0)) * vec3(1.0, 0.9, 1.25) * 0.32 + toned * pow(f, 2.4) * 0.45;
  vec3 refl = reflect(vec3(0.0, 0.0, -1.0), Nv);
  col += vec3(0.55, 0.6, 0.75) * smoothstep(-0.2, 0.9, refl.y) * pow(f, 2.0) * 0.08;
  vec3 L = normalize(vec3(-0.45, 0.55, 0.7));
  col += vec3(1.0) * pow(max(0.0, dot(Nv, L)), 320.0) * 1.1;
  col += vec3(1.0) * pow(max(0.0, dot(Nv, L)), 18.0) * 0.05;
  // The crescent of light along the upper rim, the classic glass cue.
  float cres = smoothstep(0.80, 0.975, r) * (1.0 - smoothstep(0.975, 1.0, r))
             * smoothstep(0.25, 0.95, dot(Nv.xy / max(r, 1e-4), normalize(L.xy)));
  col += vec3(0.85, 0.9, 1.0) * cres * 0.45;
  vec3 L2 = normalize(vec3(0.5 + sin(uTime * 0.3) * 0.05, -0.4, 0.75));
  col += vec3(1.0) * pow(max(0.0, dot(Nv, L2)), 260.0) * 0.28;
  // Thin rim line, slightly split in colour.
  float line = smoothstep(0.90, 0.995, r);
  col += vec3(line * 0.16, line * 0.17, smoothstep(0.88, 0.99, r) * 0.24) * (0.8 + uEnergy * 0.4);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
