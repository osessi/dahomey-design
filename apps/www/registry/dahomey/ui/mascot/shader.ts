import type { MascotCharacter, MascotMaterial } from "./types";

/*
 * Derived from Hairline Mascots — Free Starter (@hairline/mascot), https://hairlineui.com/mascots
 * MIT License · Copyright (c) Hairline UI · https://opensource.org/licenses/MIT
 * Kept from the starter: the full-screen ray march, the SDF primitives, the 2D face shapes,
 * the body deformation (squash, stretch, wobble), the plush fur shells and the floor shadow.
 * Changes (Dahomey Design): characters plug in their own shape and paint; the face is laid out
 * per character and has ten moods; a waving arm; mood signs (Zzz, hearts, sparkles, a tear);
 * three solid materials of our own (terracotta clay, glazed ceramic, matte felt) with soft
 * shadows, ambient occlusion and a studio reflection.
 */

export const VERTEX_SOURCE = `#version 300 es
precision highp float;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

/** Every uniform the fragment shader reads (the stage looks them up once per program). */
export const UNIFORMS = [
  "uResolution",
  "uTime",
  "uMood",
  "uMoodMix",
  "uBaseColor",
  "uAccentColor",
  "uDarkColor",
  "uSecondColor",
  "uDarkBg",
  "uNoiseTex",
  "uRotMat",
  "uTransform",
  "uLook",
  "uJumpY",
  "uStretch",
  "uWobbleAmp",
  "uWobblePhase",
  "uBlink",
  "uPetHappy",
  "uPetPos",
  "uPetDir",
  "uPetStrength",
  "uAngryFlush",
  "uWave",
  "uWaveSwing",
] as const;
export type UniformName = (typeof UNIFORMS)[number];

const f = (n: number) => (Number.isInteger(n) ? `${n}.0` : `${n}`);

const HEADER = /* glsl */ `
out vec4 fragColor;

uniform vec2  uResolution;
uniform float uTime;
uniform int   uMood;
uniform float uMoodMix;
uniform vec3  uBaseColor;
uniform vec3  uAccentColor;
uniform vec3  uDarkColor;
uniform vec3  uSecondColor;
uniform float uDarkBg;
uniform sampler3D uNoiseTex;
uniform mat3  uRotMat;
uniform vec3  uTransform;
uniform vec2  uLook;
uniform float uJumpY;
uniform vec2  uStretch;
uniform float uWobbleAmp;
uniform float uWobblePhase;
uniform float uBlink;
uniform float uPetHappy;
uniform vec2  uPetPos;
uniform vec2  uPetDir;
uniform float uPetStrength;
uniform float uAngryFlush;
uniform float uWave;
uniform float uWaveSwing;

const float FUR_LEN = 0.132;

float noise3(vec3 p) { return texture(uNoiseTex, p * 0.125).g; }
float furStrands(vec3 p) { return texture(uNoiseTex, p * 0.125).r; }
float cell3(vec3 p) { return texture(uNoiseTex, p * 0.125).b; }

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

/** Distance to the nearest jittered point of a 3D lattice (x) and that point's random (y). */
vec2 cells(vec3 q, float jitter) {
  vec3 c = floor(q);
  float best = 9.0, id = 0.0;
  for (int z = -1; z <= 1; z++)
    for (int y = -1; y <= 1; y++)
      for (int x = -1; x <= 1; x++) {
        vec3 n = c + vec3(float(x), float(y), float(z));
        vec3 h = hash33(n);
        float d = length(q - n - 0.5 - (h - 0.5) * jitter);
        if (d < best) { best = d; id = h.x; }
      }
  return vec2(best, id);
}

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }

float sdSphere(vec3 p, float r) { return length(p) - r; }

float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a;
  float l2 = dot(ba, ba);
  float rr = r1 - r2;
  float a2 = l2 - rr * rr;
  float il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba);
  float z = y - l2;
  vec3 x = pa * l2 - ba * y;
  float x2 = dot(x, x);
  float y2 = y * y * l2;
  float z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

float sdCircle2(vec2 p, float r) { return length(p) - r; }
float sdEllipse2(vec2 p, vec2 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}
float sdSegment2(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}
float sdBox2(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float sdArc2(vec2 p, vec2 sc, float ra, float rb) {
  p.x = abs(p.x);
  return ((sc.y * p.x > sc.x * p.y) ? length(p - sc * ra) : abs(length(p) - ra)) - rb;
}
float sdHeart2(vec2 p) {
  p.x = abs(p.x);
  p.y += 0.38;
  if (p.y + p.x > 1.0)
    return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
  return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)),
                  dot(p - 0.5 * max(p.x + p.y, 0.0), p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y);
}
float sdStar5_2D(vec2 p, float r, float rf) {
  const vec2 k1 = vec2(0.809016994375, -0.587785252292);
  const vec2 k2 = vec2(-k1.x, k1.y);
  p.x = abs(p.x);
  p -= 2.0 * max(dot(k1, p), 0.0) * k1;
  p -= 2.0 * max(dot(k2, p), 0.0) * k2;
  p.x = abs(p.x);
  p.y -= r;
  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
  float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
/** A four-point sparkle. */
float sdSparkle2(vec2 p, float r) {
  p = abs(p);
  return (pow(p.x, 0.5) + pow(p.y, 0.5) - pow(r, 0.5)) * r;
}
/** A drop, round at the bottom. */
float sdDrop2(vec2 p, float r) {
  float d = length(p) - r;
  vec2 q = vec2(abs(p.x), p.y);
  float cone = dot(q - vec2(0.0, r * 2.1), normalize(vec2(2.1, 0.95)));
  return p.y > 0.0 ? max(d, cone) * 0.5 + max(cone, -p.y) * 0.5 : d;
}

vec3 toLocal(vec3 p) {
  p.y -= uTransform.x;
  float topMask = smoothstep(-0.75, 0.65, p.y);
  p.xy -= uStretch * (0.42 + 0.58 * topMask);
  p.y = (p.y + 0.62) * uTransform.y - 0.62;
  p.xz *= uTransform.z;
  if (uWobbleAmp > 0.001) {
    p.x += sin(p.y * 5.2 - uWobblePhase) * uWobbleAmp * 0.052;
    p.y += cos(p.x * 4.5 - uWobblePhase * 0.85) * uWobbleAmp * 0.030;
  }
  return uRotMat * p;
}
`;

const SCENE = /* glsl */ `
/** The waving arm: tucked in the body at rest, raised and swinging when waving. */
float sdPaw(vec3 p) {
  if (uWave < 0.002) return 1e3;
  vec3 a = PAW_ROOT;
  float ang = mix(2.5, 0.55 + 0.3 * uWaveSwing, uWave);
  vec3 dir = normalize(vec3(sin(ang), cos(ang), 0.25));
  vec3 b = a + dir * 0.27;
  return sdRoundCone(p, a, b, 0.09, 0.105);
}

float sdScene(vec3 p) {
  float d = sdChar(p);
  if (uWave > 0.002) d = smin(d, sdPaw(p), 0.07);
  return d;
}

float mapWorld(vec3 wp) { return sdScene(toLocal(wp)); }

vec3 calcNormal(vec3 wp) {
  vec2 e = vec2(0.0028, -0.0028);
  return normalize(
    e.xyy * mapWorld(wp + e.xyy) +
    e.yyx * mapWorld(wp + e.yyx) +
    e.yxy * mapWorld(wp + e.yxy) +
    e.xxx * mapWorld(wp + e.xxx)
  );
}
`;

const FACE = /* glsl */ `
struct FaceEval { float mask; float furClear; float blush; vec3 color; float gloss; };

const vec3 INK = vec3(0.07, 0.05, 0.09);

FaceEval evalFace(vec3 lp) {
  FaceEval f; f.mask = 0.0; f.furClear = 0.0; f.blush = 0.0; f.color = INK; f.gloss = 0.0;
  float frontMask = smoothstep(FACE_FRONT, FACE_FRONT + 0.16, lp.z);
  if (frontMask <= 0.001) return f;
  bool sleepy = uMood == 6;
  vec2 look = sleepy ? vec2(0.0) : uLook;
  vec2 gaze = look * vec2(0.062, 0.042) + (uMood == 1 ? vec2(0.068, 0.055) : vec2(0.0)) + (uMood == 8 ? vec2(0.0, -0.03) : vec2(0.0));
  vec2 fp = lp.xy - vec2(0.0, FACE_Y);
  float aa = 0.010;
  vec2 cheekP = vec2(abs(fp.x - gaze.x * 0.45) - CHEEK_X, fp.y - gaze.y * 0.3 - CHEEK_Y);
  bool warm = uMood == 2 || uMood == 5 || uMood == 3 || uMood == 9 || uPetHappy > 0.2;
  f.blush = (1.0 - smoothstep(0.15, 1.15, length(cheekP / vec2(0.115, 0.072)))) * 0.40 * (warm ? 1.55 : 0.9) * frontMask;

  // Eye space: centred on each eye, scaled so every character shares the same shapes.
  vec2 ep0 = vec2(abs(fp.x - gaze.x * 0.75) - EYE_X, fp.y - (EYE_Y + gaze.y * 0.75));
  vec2 ep = ep0 / EYE_S;
  float ea = aa / EYE_S;
  float sideSign = sign(fp.x - gaze.x * 0.75);
  f.furClear = max(1.0 - smoothstep(0.085 * EYE_S, 0.165 * EYE_S, length(ep0)), 1.0 - smoothstep(0.055, 0.125, length(fp - vec2(gaze.x * 0.55, MOUTH_Y - 0.01 + gaze.y * 0.4)))) * frontMask;

  if (uPetHappy > 0.35 || uMood == 5) {
    f.mask = max(f.mask, 1.0 - smoothstep(-ea, ea, sdArc2(ep + vec2(0.0, 0.02), vec2(sin(1.05), cos(1.05)), 0.075, 0.020)));
    f.color = vec3(0.12, 0.07, 0.14); f.gloss = 0.25;
  } else if (sleepy) {
    vec2 q = vec2(ep.x, -(ep.y - 0.045));
    f.mask = max(f.mask, 1.0 - smoothstep(-ea, ea, sdArc2(q, vec2(sin(0.95), cos(0.95)), 0.07, 0.017)));
    f.color = vec3(0.12, 0.07, 0.14); f.gloss = 0.2;
  } else if (uMood == 2) {
    float pulse = 1.0 + 0.08 * sin(uTime * 6.5);
    float dH = sdHeart2(ep / (0.125 * pulse)) * 0.125 * pulse;
    float outer = 1.0 - smoothstep(-ea, ea, dH - 0.013);
    float fill = 1.0 - smoothstep(-ea, ea, dH);
    if (outer > 0.01) {
      vec3 hc = mix(vec3(0.95, 0.13, 0.35), vec3(1.0, 0.42, 0.56), smoothstep(-0.07, 0.07, ep.y));
      hc = mix(hc, vec3(1.0), (1.0 - smoothstep(0.010, 0.032, length(ep - vec2(-0.034, 0.030)))) * 0.88);
      f.color = mix(vec3(0.45, 0.04, 0.16), hc, fill); f.mask = max(f.mask, outer); f.gloss = 0.85 * fill;
    }
  } else if (uMood == 3) {
    float pulse = 1.0 + 0.07 * sin(uTime * 8.0);
    float dS = sdStar5_2D(rot2(sin(uTime * 3.0) * 0.14 * sideSign) * ep, 0.115 * pulse, 0.48);
    float outer = 1.0 - smoothstep(-ea, ea, dS - 0.014);
    float fill = 1.0 - smoothstep(-ea, ea, dS);
    if (outer > 0.01) {
      vec3 gc = mix(vec3(0.22, 0.52, 1.0), vec3(0.58, 0.82, 1.0), smoothstep(-0.06, 0.08, ep.y));
      gc = mix(gc, vec3(1.0), (1.0 - smoothstep(0.008, 0.030, length(ep - vec2(-0.022, 0.025)))) * 0.88);
      f.color = mix(vec3(0.06, 0.16, 0.42), gc, fill); f.mask = max(f.mask, outer); f.gloss = 0.9 * fill;
    }
  } else {
    bool wide = uMood == 7;
    vec2 er = wide ? vec2(0.094, 0.112) : vec2(0.086, 0.104);
    if (uMood == 8) er = vec2(0.082, 0.094);
    float dEye = sdEllipse2(ep, vec2(er.x, mix(er.y, 0.014, wide ? 0.0 : uBlink)));
    if (uMood == 4) dEye = max(dEye, (ep.y - 0.032) + (fp.x - gaze.x * 0.75) / EYE_S * sideSign * (-0.38) - 0.02);
    if (uMood == 8) dEye = max(dEye, (ep.y - 0.045) - (fp.x - gaze.x * 0.75) / EYE_S * sideSign * (-0.30) - 0.01);
    float eyeMask = 1.0 - smoothstep(-ea, ea, dEye);
    if (eyeMask > 0.005) {
      vec3 ec = INK + uBaseColor * (1.0 - smoothstep(-0.09, 0.02, ep.y)) * (1.0 - smoothstep(0.02, 0.085, length(ep - vec2(0.0, -0.04)))) * 0.24;
#if FACE_IRIS
      // An amber iris ring around a large pupil.
      float ir = length(ep - vec2(0.0, -0.006) - gaze * 0.05);
      vec3 iris = mix(uSecondColor * 1.08, uSecondColor * 0.55, smoothstep(0.03, 0.09, ir));
      ec = mix(INK, iris, smoothstep(0.044 - ea, 0.044 + ea, ir));
#endif
      float vis = (1.0 - smoothstep(0.55, 0.9, wide ? 0.0 : uBlink)) * float(1 - FACE_SCREEN);
      float c1 = 1.0 - smoothstep(0.010, wide ? 0.034 : 0.028, length(ep - (vec2(-0.028, 0.034) + gaze * 0.06)));
      float c2 = 1.0 - smoothstep(0.005, 0.014, length(ep - (vec2(0.024, -0.028) + gaze * 0.06)));
      f.color = mix(ec, vec3(1.0), clamp(c1 + c2 * 0.85, 0.0, 1.0) * vis);
      f.mask = max(f.mask, eyeMask); f.gloss = 0.95 * eyeMask;
    }
    if (uMood == 4 || uMood == 8) {
      // Brows: angry slant down to the middle, or sad slant up to the middle.
      vec2 bq = vec2(abs(fp.x - gaze.x * 0.75), fp.y - gaze.y * 0.75 - EYE_Y);
      float dB = uMood == 4
        ? sdSegment2(bq, vec2(EYE_X - 0.115 * EYE_S, 0.07 * EYE_S), vec2(EYE_X + 0.115 * EYE_S, 0.15 * EYE_S)) - 0.021
        : sdSegment2(bq, vec2(EYE_X - 0.10 * EYE_S, 0.165 * EYE_S), vec2(EYE_X + 0.10 * EYE_S, 0.115 * EYE_S)) - 0.017;
      float bm = 1.0 - smoothstep(-aa, aa, dB);
      f.furClear = max(f.furClear, (1.0 - smoothstep(0.01, 0.055, dB)) * frontMask);
      if (bm > f.mask) { f.color = uMood == 4 ? vec3(0.22, 0.05, 0.08) : vec3(0.16, 0.10, 0.18); f.gloss = 0.25; }
      f.mask = max(f.mask, bm);
    } else if (uMood == 1) {
      vec2 bp = (fp - gaze * 0.75 - vec2(0.0, EYE_Y - 0.045)) / vec2(EYE_X / 0.21, EYE_S);
      float dB = min(sdSegment2(bp, vec2(-0.29, 0.195), vec2(-0.13, 0.205)), sdSegment2(bp, vec2(0.13, 0.235), vec2(0.29, 0.215))) - 0.016;
      float bm = 1.0 - smoothstep(-aa, aa, dB);
      f.furClear = max(f.furClear, (1.0 - smoothstep(0.01, 0.05, dB)) * frontMask);
      if (bm > f.mask) { f.color = vec3(0.18, 0.12, 0.23); f.gloss = 0.2; }
      f.mask = max(f.mask, bm);
    } else if (uMood == 7) {
      vec2 bq = vec2(abs(fp.x - gaze.x * 0.75) - EYE_X, fp.y - gaze.y * 0.75 - EYE_Y - 0.19 * EYE_S);
      float dB = sdArc2(bq + vec2(0.0, 0.05), vec2(sin(0.7), cos(0.7)), 0.09, 0.014);
      float bm = 1.0 - smoothstep(-aa, aa, dB);
      f.furClear = max(f.furClear, (1.0 - smoothstep(0.01, 0.05, dB)) * frontMask);
      if (bm > f.mask) { f.color = vec3(0.16, 0.10, 0.18); f.gloss = 0.2; }
      f.mask = max(f.mask, bm);
    }
    // Sad: one glossy tear runs down from the outer corner, now and then.
    if (uMood == 8 && sideSign > 0.0) {
      float run = fract(uTime * 0.28);
      vec2 tp = fp - vec2(EYE_X + 0.07 * EYE_S, EYE_Y - 0.11 * EYE_S - run * 0.16);
      float dT = sdDrop2(tp / 0.034, 1.0) * 0.034;
      float tm = (1.0 - smoothstep(-aa, aa, dT)) * smoothstep(0.0, 0.12, run) * (1.0 - smoothstep(0.75, 1.0, run)) * uMoodMix;
      if (tm > 0.01) {
        vec3 tc = mix(vec3(0.42, 0.68, 0.96), vec3(0.88, 0.96, 1.0), 1.0 - smoothstep(0.004, 0.016, length(tp - vec2(-0.008, 0.008))));
        f.color = mix(f.color, tc, tm); f.mask = max(f.mask, tm); f.gloss = max(f.gloss, 0.9 * tm);
        f.furClear = max(f.furClear, tm);
      }
    }
  }

#if FACE_NOSE
  {
    vec2 np = fp - vec2(gaze.x * 0.6, MOUTH_Y + 0.062 + gaze.y * 0.45);
    float dN = sdEllipse2(np * vec2(1.0, 1.0 + smoothstep(-0.03, 0.03, -np.y) * 0.9), vec2(0.040, 0.026)) - 0.004;
    float nm = 1.0 - smoothstep(-aa, aa, dN);
    if (nm > 0.005) {
      vec3 nc = mix(uDarkColor * 0.75 + vec3(0.06, 0.02, 0.03), vec3(1.0), (1.0 - smoothstep(0.004, 0.014, length(np - vec2(-0.012, 0.010)))) * 0.55);
      if (nm > f.mask) { f.color = nc; f.gloss = 0.7; }
      f.mask = max(f.mask, nm);
      f.furClear = max(f.furClear, nm);
    }
  }
#endif

#if FACE_MOUTH
  vec2 mp = fp - vec2(gaze.x * 0.6, MOUTH_Y + gaze.y * 0.45);
  float dM = 1.0; bool openM = false;
  if (uMood == 4) dM = sdEllipse2(mp - vec2(0.0, 0.012), vec2(0.042, 0.022));
  else if (uMood == 1) dM = sdSegment2(mp, vec2(-0.02, -0.005), vec2(0.055, 0.015)) - 0.015;
  else if (uMood == 7) { dM = sdEllipse2(mp - vec2(0.0, -0.01), vec2(0.038, 0.05)); openM = true; }
  else if (uMood == 6) { dM = sdEllipse2(mp - vec2(0.0, 0.004), vec2(0.024, 0.02) * (1.0 + 0.25 * sin(uTime * 1.6))); openM = true; }
  else if (uMood == 8) { vec2 sp = mp - vec2(0.0, -0.075); dM = sdArc2(sp, vec2(sin(0.8), cos(0.8)), 0.062, 0.015); }
  else if (uMood == 3 || uMood == 5 || uMood == 9 || uPetHappy > 0.35) { dM = max(sdCircle2(mp - vec2(0.0, 0.025), 0.078), mp.y - 0.018); openM = true; }
  else { vec2 sp = mp - vec2(0.0, 0.045); dM = sdArc2(vec2(sp.x, -sp.y), vec2(sin(0.95), cos(0.95)), 0.072, 0.016); }
  float mm = 1.0 - smoothstep(-aa, aa, dM);
  if (mm > 0.005) {
    vec3 mc = openM ? mix(vec3(0.22, 0.06, 0.12), vec3(0.96, 0.38, 0.48), (1.0 - smoothstep(0.02, 0.052, length(mp - vec2(0.0, -0.045)))) * 0.85) : vec3(0.13, 0.06, 0.11);
    if (mm > f.mask) { f.color = mc; f.gloss = openM ? 0.3 : 0.2; }
    f.mask = max(f.mask, mm);
  }
#endif
#if FACE_SCREEN
  // On a dark screen the face is drawn light: dark features turn pale, highlights stay.
  float lum = dot(f.color, vec3(0.3, 0.59, 0.11));
  // Dark features and white highlights both become flat pale light; hearts and stars keep their colour.
  if (lum < 0.3 || min(f.color.r, min(f.color.g, f.color.b)) > 0.8) { f.color = vec3(0.78, 0.95, 1.0); f.gloss = 0.0; }
#endif
  f.mask *= frontMask;
  return f;
}
`;

const SHARED_SHADING = /* glsl */ `
vec4 evalFloorShadow(vec3 ro, vec3 rd) {
  if (rd.y >= -0.001) return vec4(0.0);
  float t = (-0.88 - ro.y) / rd.y;
  if (t <= 0.0 || t > 9.0) return vec4(0.0);
  vec3 p = ro + rd * t;
  float hs = 1.0 + max(uJumpY, 0.0) * 1.15;
  float d = length((p.xz - vec2(uStretch.x * 0.52, 0.0)) / vec2(SHADOW_W * hs, 0.48 * hs));
  float s = exp(-d * d * 3.0) * (0.24 / (1.0 + max(uJumpY, 0.0) * 1.6)) * mix(1.0, 1.45, uDarkBg);
  return vec4(mix(vec3(0.10, 0.09, 0.14), vec3(0.0), uDarkBg) * s, s);
}

/** Body colour at a point: base, light accent, second colour, dark pattern, blush, anger. */
vec3 albedo(vec4 pt, float blush, vec3 lp) {
  vec3 bc = mix(uBaseColor, uAccentColor, pt.x);
  bc = mix(bc, uSecondColor, pt.z);
  bc = mix(bc, uDarkColor, pt.y);
  bc = mix(bc, vec3(1.0, 0.42, 0.54), blush);
  bc = mix(bc, vec3(0.98, 0.24, 0.28), uAngryFlush * smoothstep(0.05, 0.55, lp.y) * 0.45);
  return bc;
}

/** Signs around the head for some moods, drawn flat in the frame (behind the body). */
vec4 moodSigns(vec2 uv) {
  if (uMoodMix < 0.01) return vec4(0.0);
  vec3 ink = mix(vec3(0.22, 0.20, 0.26), vec3(0.93, 0.92, 0.90), uDarkBg);
  vec2 o = uv - vec2(0.0, uJumpY * 0.5);
  float a = 0.0; vec3 col = ink;
  if (uMood == 6) {
    // Zzz, rising and fading.
    for (int i = 0; i < 3; i++) {
      float k = fract(uTime * 0.22 + float(i) / 3.0);
      float s = 0.030 + 0.022 * k;
      vec2 c = vec2(0.30 + k * 0.10 + sin(k * 6.0 + float(i)) * 0.015, 0.16 + k * 0.24);
      vec2 q = (o - c) / s;
      float d = min(min(sdSegment2(q, vec2(-0.8, 0.8), vec2(0.8, 0.8)), sdSegment2(q, vec2(0.8, 0.8), vec2(-0.8, -0.8))), sdSegment2(q, vec2(-0.8, -0.8), vec2(0.8, -0.8))) * s - 0.006;
      float m = (1.0 - smoothstep(-0.003, 0.003, d)) * smoothstep(0.0, 0.2, k) * (1.0 - smoothstep(0.65, 1.0, k));
      a = max(a, m * 0.9);
    }
  } else if (uMood == 2) {
    for (int i = 0; i < 2; i++) {
      float k = fract(uTime * 0.3 + float(i) * 0.5);
      float side = i == 0 ? 1.0 : -1.0;
      vec2 c = vec2(side * (0.38 + 0.03 * sin(k * 9.0)), 0.06 + k * 0.32);
      float s = 0.045 * (0.7 + 0.5 * k);
      float d = sdHeart2((o - c) / s) * s;
      float m = (1.0 - smoothstep(-0.003, 0.003, d)) * smoothstep(0.0, 0.15, k) * (1.0 - smoothstep(0.6, 1.0, k));
      if (m > a) { a = m; col = vec3(0.93, 0.22, 0.40); }
    }
  } else if (uMood == 3) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 c = vec2(cos(fi * 2.2 + 0.6) * 0.42, 0.30 + sin(fi * 1.7) * 0.08);
      float tw = 0.5 + 0.5 * sin(uTime * 5.0 + fi * 2.1);
      float s = 0.05 * (0.55 + 0.45 * tw);
      float d = sdSparkle2(o - c, s);
      a = max(a, (1.0 - smoothstep(-0.003, 0.003, d)) * (0.4 + 0.6 * tw));
    }
  }
  return vec4(col * a, a) * uMoodMix;
}
`;

/** Lighting of the solid materials (clay, ceramic, felt): shadows, occlusion, the studio. */
const SOLID = /* glsl */ `
const vec3 L1 = normalize(vec3(-0.55, 0.84, 0.72));
const vec3 L2 = normalize(vec3( 0.75, 0.35, 0.45));

float softShadow(vec3 wp, vec3 L) {
  float res = 1.0, t = 0.02;
  for (int i = 0; i < 14; i++) {
    float h = mapWorld(wp + L * t);
    res = min(res, 9.0 * h / t);
    t += clamp(h, 0.02, 0.18);
    if (res < 0.02 || t > 1.6) break;
  }
  return clamp(res, 0.0, 1.0);
}

float calcAO(vec3 wp, vec3 n) {
  float occ = 0.0, w = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.045 * float(i);
    occ += (h - mapWorld(wp + n * h)) * w;
    w *= 0.62;
  }
  return clamp(1.0 - occ * 2.4, 0.0, 1.0);
}

/** Perturbs a normal with the noise volume (a gradient by finite differences). */
vec3 bump(vec3 n, vec3 p, float freq, float amp) {
  float e = 0.35;
  vec3 q = p * freq;
  float c = noise3(q);
  vec3 g = vec3(noise3(q + vec3(e, 0.0, 0.0)), noise3(q + vec3(0.0, e, 0.0)), noise3(q + vec3(0.0, 0.0, e))) - c;
  return normalize(n - (g - n * dot(g, n)) * amp / e);
}

/** A photo studio for reflections: dark floor, soft ceiling, two softboxes. */
vec3 studio(vec3 r) {
  float up = smoothstep(-0.35, 0.9, r.y);
  vec3 c = mix(vec3(0.05, 0.05, 0.06), vec3(0.42, 0.42, 0.45), up);
  float az = atan(r.x, r.z);
  float el = asin(clamp(r.y, -1.0, 1.0));
  vec2 k = vec2(az + 0.62, el - 0.52) / vec2(0.42, 0.26);
  float key = 1.0 - smoothstep(0.75, 1.0, max(abs(k.x), abs(k.y)));
  vec2 s = vec2(az - 1.15, el - 0.05) / vec2(0.09, 0.62);
  float strip = 1.0 - smoothstep(0.6, 1.0, max(abs(s.x), abs(s.y)));
  return c + vec3(1.0) * key * 1.5 + vec3(0.92, 0.95, 1.0) * strip * 0.8;
}

/** The starter's toon-soft light, with a shadow term. */
vec3 softLight(vec3 bc, vec3 N, float sh, float wrapK) {
  float d1 = clamp((dot(N, L1) + wrapK) / (1.0 + wrapK), 0.0, 1.0) * mix(0.35, 1.0, sh);
  float d2 = clamp((dot(N, L2) + 0.38) / 1.38, 0.0, 1.0);
  return mix(bc * bc * 0.52 + bc * 0.34, bc * 1.04, d1) * 0.88 + bc * d2 * 0.24 + bc * clamp(-N.y, 0.0, 1.0) * 0.06;
}

vec3 faceOver(vec3 lit, FaceEval face, vec3 N, vec3 V, float sh) {
  if (face.mask > 0.005) {
    vec3 fl = face.color * mix(0.8, 1.0, sh) + vec3(1.0) * pow(max(dot(N, normalize(L1 + V)), 0.0), 64.0) * face.gloss * 0.55 * sh;
    lit = mix(lit, fl, face.mask);
  }
  return lit;
}

/** Shades one surface point of a solid material. */
vec3 shadeSolid(vec3 wp, vec3 rd, out float fuzz) {
  fuzz = 0.0;
  vec3 lp = toLocal(wp);
  vec3 N = calcNormal(wp);
  vec3 V = -rd;
  vec4 pt = charPaint(lp);
  FaceEval face = evalFace(lp);
  vec3 bc = albedo(pt, face.blush, lp);
  float clean = 1.0 - max(face.mask, pt.w * 0.0);
  float sh = softShadow(wp + N * 0.012, L1);
  float ao = calcAO(wp, N);
  float facing = max(dot(N, V), 0.0);
  vec3 col;
#if MAT_CLAY
  // Terracotta: hand-pressed dents, a fine grain and dark specks; matte, warm in the shade.
  vec3 Nb = bump(N, lp, 3.2, 0.16 * clean);
  Nb = bump(Nb, lp, 26.0, 0.05 * clean);
  // Round dark specks: the peaks of the cellular channel, thinned by a second octave.
  float speck = smoothstep(0.80, 0.9, furStrands(lp * 15.0)) * smoothstep(0.45, 0.6, noise3(lp * 6.0 + 3.1));
  bc *= 1.0 - 0.26 * speck * clean;
  bc *= 0.90 + 0.16 * noise3(lp * 5.0);
  col = softLight(bc, Nb, sh, 0.42);
  col += bc * vec3(0.55, 0.28, 0.16) * (1.0 - clamp(dot(Nb, L1) * 0.5 + 0.5, 0.0, 1.0)) * 0.16;
  col *= mix(0.55, 1.0, ao);
  col += vec3(1.0, 0.92, 0.84) * pow(max(dot(Nb, normalize(L1 + V)), 0.0), 10.0) * 0.07 * sh;
#elif MAT_CERAMIC
  // Glazed ceramic: a thin glossy coat over the colour, pooling darker in the hollows.
  vec3 Nb = bump(N, lp, 2.0, 0.025 * clean);
  bc = mix(bc * bc * 0.9, bc, mix(0.55, 1.0, ao));
  col = softLight(bc, Nb, sh, 0.30);
  col *= mix(0.5, 1.0, ao);
  vec3 R = reflect(rd, Nb);
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(Nb, V), 0.0), 5.0);
  col = mix(col, studio(R) * mix(0.35, 1.0, ao), clamp(fres * 0.9 + 0.08, 0.0, 1.0) * clean);
  vec3 H = normalize(L1 + V);
  col += vec3(1.0) * pow(max(dot(Nb, H), 0.0), 220.0) * 1.4 * sh * clean;
#else
  // Matte felt: pressed fibres, very soft light, a velvet sheen at the edges, a fuzzy outline.
  float fib = furStrands(lp * 70.0);
  vec3 Nb = bump(N, lp, 48.0, 0.22 * clean);
  bc *= 0.93 + 0.12 * fib;
  col = softLight(bc, Nb, sh, 0.62);
  col *= mix(0.6, 1.0, ao);
  col += mix(bc, vec3(1.0), 0.45) * pow(1.0 - facing, 2.6) * 0.20 * clean;
  fuzz = fib;
#endif
  col = faceOver(col, face, N, V, sh);
  return col;
}
`;

/** The plush fur march of the starter, on any character. */
const PLUSH_MAIN = /* glsl */ `
/** The skin under the fur: colour, and the face's coverage in alpha. */
vec4 plushCore(vec3 wp, vec3 lp, vec3 V, vec3 L1, vec3 L2) {
  vec3 N = calcNormal(wp);
  FaceEval face = evalFace(lp);
  vec4 pt = charPaint(lp);
  vec3 bc = albedo(pt, face.blush, lp);
  float d1 = clamp((dot(N, L1) + 0.46) / 1.46, 0.0, 1.0);
  float d2 = clamp((dot(N, L2) + 0.38) / 1.38, 0.0, 1.0);
  vec3 lit = mix(bc * bc * 0.52 + bc * 0.34, bc * 1.04, d1) * 0.88 + bc * d2 * 0.26;
  // Bare parts (a screen, a shell, a beak) are smooth and a little glossy.
  lit += vec3(1.0) * pow(max(dot(N, normalize(L1 + V)), 0.0), 48.0) * 0.35 * smoothstep(0.85, 1.0, pt.w);
  if (face.mask > 0.005) {
    vec3 fl = face.color + vec3(1.0) * pow(max(dot(N, normalize(L1 + V)), 0.0), 64.0) * face.gloss * 0.55;
    lit = mix(lit, fl, face.mask);
  }
  lit *= 1.0 - face.furClear * (1.0 - face.mask) * 0.18;
  return vec4(lit, face.mask);
}

vec4 renderBody(vec3 ro, vec3 rd, float tStart, float tEnd) {
  vec4 body = vec4(0.0);
  float t = tStart;
  bool hit = false;
  for (int i = 0; i < 48; i++) {
    float dO = mapWorld(ro + rd * t) - FUR_LEN;
    if (dO < 0.003) { hit = true; break; }
    t += max(dO * 0.85, 0.008);
    if (t > tEnd) break;
  }
  if (!hit) return body;
  vec3 L1 = normalize(vec3(-0.55, 0.84, 0.72));
  vec3 L2 = normalize(vec3( 0.75, 0.35, 0.45));
  vec3 V = -rd;
  vec3 Nbase, bcShell;
  FaceEval faceShell;
  float shellFur, minAO, lightSum, rim;
  bool enter = true;
  float dt = 0.0175;
  vec3 accumCol = vec3(0.0); float accumAlpha = 0.0;
  for (int i = 0; i < 56; i++) {
    vec3 wp = ro + rd * t;
    if (enter) {
      // Entering a fur shell (the first, or one behind an ear, a trunk, a tail): its light and paint.
      enter = false;
      Nbase = calcNormal(wp);
      faceShell = evalFace(toLocal(wp));
      // Paint is read on the skin under the fur, not at the fur's tips.
      vec3 lpSkin = toLocal(wp - Nbase * max(mapWorld(wp), 0.0));
      vec4 ptShell = charPaint(lpSkin);
      bcShell = albedo(ptShell, 0.0, lpSkin);
      shellFur = FUR_LEN * (1.0 - max(max(faceShell.furClear * 0.85, faceShell.mask), ptShell.w));
      float facing = max(dot(Nbase, V), 0.0);
      minAO = mix(0.46, 0.68, facing);
      lightSum = clamp(dot(Nbase, L1) * 0.52 + 0.55, 0.0, 1.0) * 0.82 + clamp(dot(Nbase, L2) * 0.45 + 0.56, 0.0, 1.0) * 0.26 + clamp(-Nbase.y * 0.5 + 0.5, 0.0, 1.0) * 0.22;
      rim = pow(1.0 - facing, 1.9);
      t += fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * dt * 0.82;
      wp = ro + rd * t;
    }
    vec3 lp = toLocal(wp);
    float dCore = sdScene(lp);
    if (dCore > FUR_LEN + 0.03 && i > 2) {
      // Out of the fur past an ear, a trunk or a tail: on to the next shell behind it.
      t += dCore - FUR_LEN;
      if (t > tEnd) break;
      for (int j = 0; j < 28; j++) {
        float dO = mapWorld(ro + rd * t) - FUR_LEN;
        if (dO < 0.003) break;
        t += max(dO * 0.85, 0.008);
        if (t > tEnd) break;
      }
      if (t > tEnd) break;
      enter = true;
      continue;
    }

    if (dCore <= 0.002) {
      vec4 core = plushCore(wp, lp, V, L1, L2);
      accumCol = core.a > 0.5 ? mix(accumCol + (1.0 - accumAlpha) * core.rgb, core.rgb, core.a * 0.95) : accumCol + (1.0 - accumAlpha) * core.rgb;
      accumAlpha = 1.0;
      break;
    }
    if (dCore < shellFur && faceShell.mask < 0.15) {
      float h = clamp(dCore / max(shellFur, 0.01), 0.0, 1.0);
      vec3 qSurf = lp - Nbase * dCore;
      vec2 rad = qSurf.xy - vec2(0.0, FACE_Y - 0.01);
      vec3 comb = vec3(rad / max(length(rad), 0.14) * 0.072 * smoothstep(0.0, 0.35, length(rad)), 0.0);
      vec3 pet = vec3(uPetDir * 0.18, 0.0) * exp(-dot(qSurf.xy - uPetPos, qSurf.xy - uPetPos) * 5.5) * uPetStrength;
      vec3 clump = (texture(uNoiseTex, qSurf * 2.25).rgb - 0.5) * 0.036;
      vec3 qs = qSurf - (comb + vec3(0.0, -0.058, 0.0) + clump + pet) * (h * h);
      float ff = furStrands(qs * 72.0);
      float tg = noise3(qs * 22.0 + vec3(2.3, 4.1, 1.7));
      float thresh = mix(0.06, 0.80, pow(h, 0.84));
      float den = smoothstep(thresh, thresh + 0.24, mix(ff, ff * (0.68 + 0.48 * tg), 0.50));
      if (den > 0.01) {
        vec3 bc = mix(bcShell, vec3(1.0, 0.42, 0.54), faceShell.blush * (1.0 - h * 0.4));
        bc = mix(bc, vec3(0.98, 0.24, 0.28), uAngryFlush * smoothstep(0.05, 0.55, lp.y) * 0.45);
        float hPow = pow(h, 0.60);
        float ao = mix(minAO, 1.12, hPow);
        vec3 rt = mix(bc * bc * 0.58 + bc * 0.48, bc * 1.06, hPow);
        vec3 fc = rt * lightSum * ao;
        fc += mix(bc, vec3(1.0, 0.98, 0.96), 0.60) * rim * (0.30 + 0.46 * h);
        fc *= (0.94 + 0.12 * tg) * (1.0 - faceShell.furClear * 0.14 * (1.0 - h));
        float sa = clamp(den * (0.50 + 0.30 * (1.0 - h)), 0.0, 1.0);
        accumCol += (1.0 - accumAlpha) * fc * sa;
        accumAlpha += (1.0 - accumAlpha) * sa;
        if (accumAlpha > 0.94) break;
      }
    }
    t += dt;
  }
  // The march ran out before the fur was opaque (deep overlaps of ears, trunks, tails):
  // the skin underneath shows through what is left, so there are no holes.
  if (accumAlpha < 0.94) {
    for (int j = 0; j < 40; j++) {
      vec3 wp = ro + rd * t;
      float d = mapWorld(wp);
      if (d < 0.002) {
        vec4 core = plushCore(wp, toLocal(wp), V, L1, L2);
        accumCol += (1.0 - accumAlpha) * core.rgb;
        accumAlpha = 1.0;
        break;
      }
      t += max(d * 0.85, 0.004);
      if (t > tEnd) break;
    }
  }
  return vec4(accumCol, accumAlpha);
}
`;

const SOLID_MAIN = /* glsl */ `
vec4 renderBody(vec3 ro, vec3 rd, float tStart, float tEnd) {
  float t = tStart, minD = 1e3, tMin = tStart;
  bool hit = false;
  for (int i = 0; i < 80; i++) {
    float d = mapWorld(ro + rd * t);
    if (d < minD) { minD = d; tMin = t; }
    if (d < 0.0012) { hit = true; break; }
    t += d * 0.82;
    if (t > tEnd) break;
  }
  float fuzz;
  if (hit) {
    vec3 col = shadeSolid(ro + rd * t, rd, fuzz);
    return vec4(col, 1.0);
  }
#if MAT_FELT
  // A felt outline: loose fibres just past the surface.
  if (minD < 0.016) {
    vec3 col = shadeSolid(ro + rd * tMin, rd, fuzz);
    float a = (1.0 - minD / 0.016) * smoothstep(0.25, 0.75, fuzz) * 0.85;
    return vec4(col * a, a);
  }
#endif
  return vec4(0.0);
}
`;

const MAIN = /* glsl */ `
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
  vec3 ro = vec3(0.0, 0.02, 3.38);
  vec3 rd = normalize(vec3(uv.x, uv.y - 0.02, -1.68));
  vec4 shadow = evalFloorShadow(ro, rd);
  vec4 signs = moodSigns(uv);
  shadow = signs + shadow * (1.0 - signs.a);

  vec3 oc = ro - vec3(uStretch.x * 0.6, uJumpY + uStretch.y * 0.6 - 0.05, 0.0);
  float b = dot(oc, rd);
  float disc = b * b - (dot(oc, oc) - BOUND2);
  vec4 body = vec4(0.0);
  if (disc >= 0.0) {
    float hSpan = sqrt(disc);
    body = renderBody(ro, rd, max(0.45, -b - hSpan), min(5.4, -b + hSpan));
  }
  if (body.a > 0.001) {
    vec3 u = body.rgb / body.a;
    u = clamp(u / (1.0 + 0.14 * max(u - 0.78, 0.0)), 0.0, 1.0);
    body.rgb = u * body.a;
  }
  fragColor = vec4(body.rgb + shadow.rgb * (1.0 - body.a), body.a + shadow.a * (1.0 - body.a));
}
`;

/** The fragment shader of one character in one material. */
export function fragmentSource(character: MascotCharacter, material: MascotMaterial): string {
  const face = character.face;
  const bound = character.bound ?? Math.sqrt(2.02);
  const defines = [
    "#version 300 es",
    "precision highp float;",
    "precision mediump sampler3D;",
    `#define MAT_PLUSH ${material === "plush" ? 1 : 0}`,
    `#define MAT_CLAY ${material === "clay" ? 1 : 0}`,
    `#define MAT_CERAMIC ${material === "ceramic" ? 1 : 0}`,
    `#define MAT_FELT ${material === "felt" ? 1 : 0}`,
    `#define FACE_Y ${f(face.y)}`,
    `#define EYE_X ${f(face.eyeX)}`,
    `#define EYE_Y ${f(face.eyeY)}`,
    `#define EYE_S ${f(face.eyeScale)}`,
    `#define MOUTH_Y ${f(face.mouthY ?? -0.115)}`,
    `#define FACE_MOUTH ${face.mouthY === null ? 0 : 1}`,
    `#define FACE_NOSE ${face.nose ? 1 : 0}`,
    `#define FACE_IRIS ${face.iris ? 1 : 0}`,
    `#define FACE_SCREEN ${face.screen ? 1 : 0}`,
    `#define CHEEK_X ${f(face.cheekX)}`,
    `#define CHEEK_Y ${f(face.cheekY)}`,
    `#define FACE_FRONT ${f(face.frontZ)}`,
    `#define PAW_ROOT vec3(${character.paw.map(f).join(", ")})`,
    `#define BOUND2 ${f(Math.round(bound * bound * 1000) / 1000)}`,
    `#define SHADOW_W ${f(Math.min(0.95, 0.72 * (bound / Math.sqrt(2.02))))}`,
  ].join("\n");
  return [
    defines,
    HEADER,
    character.sdf,
    character.paint,
    SCENE,
    FACE,
    SHARED_SHADING,
    material === "plush" ? PLUSH_MAIN : SOLID + SOLID_MAIN,
    MAIN,
  ].join("\n");
}
