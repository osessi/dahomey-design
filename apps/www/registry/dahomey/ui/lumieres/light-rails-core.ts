/*
 * Light rails: the settings, their validation, and a raw WebGL renderer for one fragment shader
 * that draws bundles of thin luminous strokes. No dependency.
 *
 * How the shader works: each shape maps a pixel to a "rail coordinate" g (rail k runs along
 * g = k + 0.5), a coordinate v along the rails, a colour coordinate c in 0..1 and a presence
 * envelope. The stroke profile is measured in device pixels through the screen-space derivative
 * of g, so every rail stays sharp at any size and the bundle turns into a smooth glow where rails
 * converge. Light is added on the background (screen blend) or, on a light background, laid on it
 * like ink.
 */

export const LIGHT_RAILS_SHAPES = ["fan", "spiral", "cosmos", "horizon", "rays", "beams", "waves"] as const;
export type LightRailsShape = (typeof LIGHT_RAILS_SHAPES)[number];

export const LIGHT_RAILS_MOTIONS = ["trails", "flow", "pulse", "still"] as const;
export type LightRailsMotion = (typeof LIGHT_RAILS_MOTIONS)[number];

export type LightRailsSettings = {
  /** The figure the rails draw. */
  shape: LightRailsShape;
  /** How the light moves: comets along the rails, a slow drift, a breathing wave, or nothing. */
  motion: LightRailsMotion;
  /** The gradient across the rails, 2 to 6 hex colours. */
  colors: string[];
  /** The background, a hex colour. A light one switches to ink rendering. */
  background: string;
  /** Number of rails, 4 to 160. */
  rails: number;
  /** Stroke thickness in CSS pixels, 0.3 to 6. */
  thickness: number;
  /** Motion speed, 0 to 3 (1 is the reference pace). */
  speed: number;
  /** Film grain, 0 to 1. */
  grain: number;
  /** Depth blur on part of the rails, 0 to 1. */
  blur: number;
  /** Halo around the rails and the bundle, 0 to 1. */
  glow: number;
  /** Overall light, 0.1 to 3. */
  intensity: number;
  /** Rotation of the figure, in degrees (-180 to 180). */
  angle: number;
  /** Opening of the figure (fan width, spiral twist, orbit tilt…), 0 to 1. */
  spread: number;
  /** Variation seed: which rails are bright, thick, blurred, and where the trails start. */
  seed: number;
  /** Horizontal shift of the figure, -1 (left edge) to 1 (right edge). */
  x: number;
  /** Vertical shift of the figure, -1 (bottom edge) to 1 (top edge). */
  y: number;
};

export const LIGHT_RAILS_DEFAULTS: LightRailsSettings = {
  shape: "fan",
  motion: "trails",
  colors: ["#2a36a8", "#6d7de6", "#f2d6e2", "#6d7de6", "#2a36a8"],
  background: "#05061a",
  rails: 56,
  thickness: 1.1,
  speed: 1,
  grain: 0.18,
  blur: 0.25,
  glow: 0.55,
  intensity: 1.1,
  angle: 0,
  spread: 0.5,
  seed: 7,
  x: 0,
  y: 0,
};

/** Bounds of the numeric settings: [min, max, step]. The studio's sliders read them too. */
export const LIGHT_RAILS_RANGES = {
  rails: [4, 160, 1],
  thickness: [0.3, 6, 0.1],
  speed: [0, 3, 0.05],
  grain: [0, 1, 0.01],
  blur: [0, 1, 0.01],
  glow: [0, 1, 0.01],
  intensity: [0.1, 3, 0.05],
  angle: [-180, 180, 1],
  spread: [0, 1, 0.01],
  seed: [0, 999, 1],
  x: [-1, 1, 0.01],
  y: [-1, 1, 0.01],
} as const satisfies Record<string, readonly [number, number, number]>;

export type LightRailsNumericKey = keyof typeof LIGHT_RAILS_RANGES;

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** "#abc" or "#aabbcc" (with or without #) as 0..1 sRGB channels; null when it is not a hex colour. */
export function parseHex(input: string): [number, number, number] | null {
  const m = HEX.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].replace(/./g, (x) => x + x) : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

/** A hex colour in its canonical form, "#aabbcc", or null. */
export function normalizeHex(input: string): string | null {
  const rgb = parseHex(input);
  return rgb ? `#${rgb.map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("")}` : null;
}

/** Relative luminance (WCAG) of a hex colour; 0 when it does not parse. */
export function luminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/**
 * Any partial or untrusted input (props, imported JSON) as complete, valid settings: unknown
 * shapes and motions fall back to the defaults, numbers are clamped and rounded to their step,
 * invalid colours are dropped and the gradient is kept between 2 and 6 stops.
 */
export function normalizeSettings(input: Partial<Record<keyof LightRailsSettings, unknown>> = {}, base: LightRailsSettings = LIGHT_RAILS_DEFAULTS): LightRailsSettings {
  const out: LightRailsSettings = { ...base, colors: [...base.colors] };
  if (typeof input.shape === "string" && (LIGHT_RAILS_SHAPES as readonly string[]).includes(input.shape)) out.shape = input.shape as LightRailsShape;
  if (typeof input.motion === "string" && (LIGHT_RAILS_MOTIONS as readonly string[]).includes(input.motion)) out.motion = input.motion as LightRailsMotion;
  if (Array.isArray(input.colors)) {
    const colors = input.colors.map((c) => (typeof c === "string" ? normalizeHex(c) : null)).filter((c): c is string => c !== null).slice(0, 6);
    if (colors.length === 1) colors.push(colors[0]);
    if (colors.length >= 2) out.colors = colors;
  }
  if (typeof input.background === "string") out.background = normalizeHex(input.background) ?? out.background;
  for (const key of Object.keys(LIGHT_RAILS_RANGES) as LightRailsNumericKey[]) {
    const raw = input[key];
    const value = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    if (!Number.isFinite(value)) continue;
    const [min, max, step] = LIGHT_RAILS_RANGES[key];
    out[key] = clamp(Math.round(value / step) * step, min, max);
    out[key] = Number(out[key].toFixed(4));
  }
  return out;
}

export const LIGHT_RAILS_JSON_VERSION = 1;

/** The settings as a small JSON document (what the studio exports). */
export function settingsToJSON(settings: LightRailsSettings): string {
  return JSON.stringify({ $type: "dahomey/light-rails", version: LIGHT_RAILS_JSON_VERSION, ...normalizeSettings(settings) }, null, 2);
}

/** Reads a JSON document of settings; the error says why it was refused. */
export function settingsFromJSON(text: string): { ok: true; settings: LightRailsSettings } | { ok: false; error: "syntax" | "shape" } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "syntax" };
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false, error: "shape" };
  const known = ["shape", "motion", "colors", "background", ...Object.keys(LIGHT_RAILS_RANGES)];
  if (!known.some((k) => k in data)) return { ok: false, error: "shape" };
  return { ok: true, settings: normalizeSettings(data as Partial<LightRailsSettings>) };
}

/** The JSX of a <LightRails> with the props that differ from `base` (the defaults, or a preset). */
export function settingsToJsx(settings: LightRailsSettings, options: { preset?: string; base?: LightRailsSettings; className?: string } = {}): string {
  const base = options.base ?? LIGHT_RAILS_DEFAULTS;
  const props: string[] = [];
  if (options.className) props.push(`className="${options.className}"`);
  if (options.preset) props.push(`preset="${options.preset}"`);
  for (const key of Object.keys(LIGHT_RAILS_DEFAULTS) as (keyof LightRailsSettings)[]) {
    const value = settings[key];
    if (JSON.stringify(value) === JSON.stringify(base[key])) continue;
    if (typeof value === "string") props.push(`${key}="${value}"`);
    else if (typeof value === "number") props.push(`${key}={${value}}`);
    else props.push(`${key}={[${value.map((c) => `"${c}"`).join(", ")}]}`);
  }
  if (props.length === 0) return "<LightRails />";
  const oneLine = `<LightRails ${props.join(" ")} />`;
  return oneLine.length <= 80 ? oneLine : `<LightRails\n${props.map((p) => `  ${p}`).join("\n")}\n/>`;
}

/** A CSS background that stands for the figure when WebGL is missing: never an empty frame. */
export function cssFallback(settings: LightRailsSettings): string {
  const stops = settings.colors;
  const list = (alpha: string) => stops.map((c) => `${c}${alpha}`).join(", ");
  const ink = luminance(settings.background) > 0.4;
  const a = ink ? "66" : "aa";
  const turn = `${settings.angle}deg`;
  const fig: Record<LightRailsShape, string> = {
    fan: `radial-gradient(60% 90% at 50% 0%, ${stops[Math.floor(stops.length / 2)]}${a}, transparent 70%), conic-gradient(from calc(150deg + ${turn}) at 50% -10%, transparent, ${list(a)}, transparent 60deg)`,
    spiral: `conic-gradient(from ${turn} at 50% 50%, ${list(a)}, ${stops[0]}${a})`,
    cosmos: `radial-gradient(ellipse 70% 35% at 50% 50%, ${list(a)}, transparent 72%)`,
    horizon: `linear-gradient(calc(180deg + ${turn}), transparent 45%, ${list(a)})`,
    rays: `conic-gradient(from calc(-60deg + ${turn}) at 50% 110%, transparent, ${list(a)}, transparent 120deg)`,
    beams: `linear-gradient(calc(100deg + ${turn}), transparent 20%, ${list(a)}, transparent 80%)`,
    waves: `linear-gradient(calc(180deg + ${turn}), transparent 25%, ${list(a)}, transparent 75%)`,
  };
  return `${fig[settings.shape]}, ${settings.background}`;
}

/* ------------------------------------------------------------------ shader */

const SHAPE_INDEX: Record<LightRailsShape, number> = { fan: 0, spiral: 1, cosmos: 2, horizon: 3, rays: 4, beams: 5, waves: 6 };
const MOTION_INDEX: Record<LightRailsMotion, number> = { trails: 0, flow: 1, pulse: 2, still: 3 };

const VERTEX = `
ATTR vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
uniform vec2 uRes;
uniform float uTime;
uniform float uShape;
uniform float uMotion;
uniform float uCount;
uniform float uThick;
uniform float uGlow;
uniform float uBlur;
uniform float uGrain;
uniform float uIntensity;
uniform float uAngle;
uniform float uSpread;
uniform float uSeed;
uniform vec2 uShift;
uniform float uDpr;
uniform float uInk;
uniform vec3 uBg;
uniform vec3 uStops[6];
uniform float uStopCount;

const float TAU = 6.28318530718;

float hash(float n) { return fract(sin(n * 91.3458 + uSeed * 47.853) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

/* OKLab to linear sRGB: the stops are interpolated in OKLab, where a blend keeps its lightness
   and never passes through grey or a muddy middle. */
vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return max(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s), 0.0);
}

vec3 ramp(float x) {
  float n = uStopCount - 1.0;
  float f = clamp(x, 0.0, 1.0) * n;
  vec3 c = uStops[0];
  for (int i = 1; i < 6; i++) {
    float fi = float(i);
    if (fi > n) break;
    c = mix(c, uStops[i], smoothstep(fi - 1.0, fi, f));
  }
  return oklabToLinear(c);
}

/* One layer of the figure at q: rail coordinate g, its change per device pixel wa when it must be
   computed by hand (an angle jumps at its seam, where screen derivatives would lie; 0 otherwise),
   position v along the rails, colour coordinate c, presence env. */
void field(vec2 q, float layer, float t, out float g, out float wa, out float v, out float c, out float env) {
  float N = uCount;
  float flow = uMotion > 0.5 && uMotion < 1.5 ? 1.0 : 0.0;
  float drift = t * 0.35 * flow;
  wa = 0.0;
  if (uShape < 0.5) {
    // fan: rails fall from a point above the frame and open like a bell
    float y = 0.62 - q.y;
    float yy = max(y, 1e-3);
    float width = mix(0.22, 1.25, uSpread) * pow(yy, 1.55);
    float x = q.x / width + 0.05 * flow * sin(yy * 2.6 - drift * 1.7);
    g = (x * 0.5 + 0.5) * N;
    v = yy;
    c = x * 0.5 + 0.5;
    env = smoothstep(1.03, 0.82, abs(x)) * smoothstep(0.0, 0.1, y);
  } else if (uShape < 1.5) {
    // spiral: logarithmic arms around the centre
    float r = length(q);
    float tw = mix(0.06, 0.9, uSpread);
    float lr = tw * log(r + 1e-4) - drift * 0.12;
    float a1 = atan(q.y, q.x) / TAU;
    g = (a1 + lr) * N;
    vec2 grad = (vec2(-q.y, q.x) / TAU + tw * q) / max(r * r, 1e-6);
    wa = N * (abs(grad.x) + abs(grad.y)) / min(uRes.x, uRes.y);
    v = r * 1.6;
    c = clamp(r / 0.78, 0.0, 1.0);
    env = smoothstep(0.015, 0.13, r) * smoothstep(0.98, 0.42, r);
  } else if (uShape < 2.5) {
    // cosmos: tilted orbits around a small star; the far half of the disc sits a little back
    float tilt = mix(0.92, 0.22, uSpread);
    vec2 p = vec2(q.x, q.y / tilt);
    float a = atan(p.y, p.x);
    float r = length(p) + 0.018 * length(p) * sin(a * 3.0 + uSeed) + 0.006 * flow * sin(a * 2.0 - drift * 2.0);
    float r0 = 0.07, r1 = 0.86;
    float k = (r - r0) / (r1 - r0);
    g = k * N;
    v = a / TAU * (10.0 / 3.0); // one orbit: whole periods of every motion term (0.9, 0.3 per unit)
    c = clamp(k, 0.0, 1.0);
    env = smoothstep(-0.02, 0.06, k) * smoothstep(1.02, 0.78, k) * mix(0.5, 1.0, smoothstep(-0.12, 0.12, -p.y));
  } else if (uShape < 3.5) {
    // horizon: rails on a floor that runs to the horizon, faintly mirrored above it
    float h = 0.06;
    float d = h - q.y;
    float above = step(0.0, -d);
    float dd = max(abs(d), 1e-3);
    float xw = q.x / dd * mix(0.08, 0.42, uSpread) + 0.04 * flow * sin(1.0 / dd * 0.6 - drift * 2.0);
    g = (xw * 0.5 + 0.5) * N;
    v = 0.25 / dd;
    c = xw * 0.5 + 0.5;
    env = smoothstep(1.03, 0.82, abs(xw)) * smoothstep(0.0, 0.045, dd) * mix(1.0, 0.22, above);
  } else if (uShape < 4.5) {
    // rays: straight rays from a sun below the frame
    vec2 p = q - vec2(0.0, -0.66);
    float r = length(p);
    float a = atan(p.x, p.y) + 0.03 * flow * sin(r * 3.0 - drift * 2.0);
    float x = a / (mix(0.28, 1.0, uSpread) * 3.14159265);
    g = (x * 0.5 + 0.5) * N;
    v = r;
    c = x * 0.5 + 0.5;
    env = smoothstep(1.03, 0.82, abs(x)) * smoothstep(0.08, 0.3, r) * smoothstep(2.1, 0.7, r);
  } else if (uShape < 5.5) {
    // beams: two twisting ribbons crossing the frame
    float side = layer > 0.5 ? -1.0 : 1.0;
    float ph = layer * 2.3 + uSeed * 0.37;
    float x0 = q.x;
    float y0 = 0.13 * side * sin(x0 * 1.5 + ph + drift) + 0.06 * side;
    float w = mix(0.05, 0.3, uSpread) * (0.3 + 0.7 * abs(cos(x0 * 1.15 + ph * 1.3 + drift * 0.8)));
    float x = (q.y - y0) / w;
    g = (x * 0.5 + 0.5) * N;
    v = x0 + 2.0;
    c = layer > 0.5 ? 1.0 - (x * 0.5 + 0.5) : x * 0.5 + 0.5;
    env = smoothstep(1.03, 0.8, abs(x)) * (layer > 0.5 ? 0.75 : 1.0);
  } else {
    // waves: a band of rails rolling like swell
    float band = mix(0.18, 0.62, uSpread);
    float disp = 0.07 * sin(q.x * 3.1 + q.y * 1.7 + drift * 1.3 + uSeed) + 0.035 * sin(q.x * 7.3 - q.y * 2.9 - drift * 0.9);
    float x = (q.y + disp) / band;
    g = (x * 0.5 + 0.5) * N;
    v = q.x + 2.0;
    c = x * 0.5 + 0.5;
    env = smoothstep(1.03, 0.8, abs(x));
  }
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float s = min(uRes.x, uRes.y);
  vec2 q = (frag - 0.5 * uRes * (1.0 + uShift)) / s;
  float ca = cos(uAngle), sa = sin(uAngle);
  q = mat2(ca, -sa, sa, ca) * q;
  float t = uTime;

  vec3 lightC = vec3(0.0);
  float lightI = 0.0;
  vec3 haze = vec3(0.0);

  for (int L = 0; L < 2; L++) {
    float layer = float(L);
    if (L == 1 && (uShape < 4.5 || uShape > 5.5)) break;
    float g, wa, v, c, env;
    field(q, layer, t, g, wa, v, c, env);
    // derivatives first, while every pixel of the quad still runs the same code
    float N = uCount;
    float fw = fwidth(g);
    float w = max(wa > 0.0 ? wa : fw, 1e-5);
    if (env <= 0.0005) continue;

    float id = mod(floor(g), N) + layer * 997.0;
    float h1 = hash(id), h2 = hash(id + 17.31), h3 = hash(id + 41.97), h4 = hash(id + 73.13);
    float dpx = abs(fract(g) - 0.5) / w;

    float thick = uThick * uDpr * (0.55 + 0.9 * h2);
    float blurPx = uBlur * uDpr * 9.0 * h3 * h3;
    float sigma = sqrt(thick * thick + blurPx * blurPx) * 0.62;
    float core = exp(-dpx * dpx / (sigma * sigma)) * min(1.0, thick / max(sigma * 1.6, 1e-3) + 0.35);
    float halo = uGlow * 0.3 * exp(-dpx / (sigma * 3.0 + 5.0 * uDpr));
    // where rails crowd together (less than a stroke apart), show their average coverage
    float dense = smoothstep(0.25, 1.0, sigma * w * 2.0);
    float line = mix(core + halo, min(1.15, sigma * w * 1.8) + uGlow * 0.3, dense);

    float b = mix(0.28, 1.0, h1 * h1);
    if (h1 > 0.94) b = 1.55;
    if (uInk > 0.5) b = mix(0.6, 1.0, b);

    float m = 1.0;
    if (uMotion < 0.5) {
      float ph = fract(v * 0.9 - t * (0.35 + 0.55 * h2) + h4 * 7.0);
      float tail = pow(ph, 6.0) * smoothstep(1.0, 0.982, ph);
      float has = step(0.32, h4);
      m = 0.2 + has * 1.6 * tail;
    } else if (uMotion < 1.5) {
      m = 0.72 + 0.28 * sin(TAU * 0.9 * v - t * (1.2 + h2) + h4 * TAU);
    } else if (uMotion < 2.5) {
      float wave = 0.5 + 0.5 * sin(t * 2.0 - c * 6.5 - TAU * 0.3 * v + h4 * 1.2);
      m = 0.3 + 0.95 * wave * wave;
    }

    vec3 col = ramp(c);
    float k = line * b * m * env;
    lightC += col * k;
    lightI += k;
    haze += col * env * (uMotion < 0.5 ? 0.55 : m);
  }

  // the star at the heart of the orbits
  if (uShape > 1.5 && uShape < 2.5) {
    float r = length(q);
    vec3 sc = ramp(0.0);
    float star = exp(-r * 34.0) * 1.4 + exp(-r * 9.0) * 0.25;
    lightC += mix(sc, vec3(1.0), 0.5) * star;
    lightI += star;
  }
  // the low sun the rays come from
  if (uShape > 3.5 && uShape < 4.5) {
    float r = length(q - vec2(0.0, -0.66));
    float sun = exp(-r * 7.0) * 0.9 + exp(-r * 2.2) * 0.12;
    lightC += mix(ramp(0.5), vec3(1.0), 0.35) * sun;
    lightI += sun;
  }
  // the horizon line itself
  if (uShape > 2.5 && uShape < 3.5) {
    float hl = exp(-abs(q.y - 0.06) * 140.0) * 0.6 + exp(-abs(q.y - 0.06) * 18.0) * 0.12;
    float span = smoothstep(1.2, 0.0, abs(q.x));
    lightC += ramp(0.5 + q.x * 0.4) * hl * span;
    lightI += hl * span;
  }

  vec3 L = (lightC + haze * uGlow * 0.14) * uIntensity;
  float I = (lightI + uGlow * 0.14 * dot(haze, vec3(0.333))) * uIntensity;

  vec3 col;
  if (uInk > 0.5) {
    vec3 ink = L / max(I, 1e-4);
    col = mix(uBg, ink, 1.0 - exp(-I * 3.2));
  } else {
    col = 1.0 - (1.0 - uBg) * exp(-L * 1.2);
  }

  col = max(col, 0.0);
  col = mix(col * 12.92, 1.055 * pow(col, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));
  // film grain, then a triangular dither of one 8-bit step so slow gradients never band
  float n = hash2(frag + fract(t * 7.13) * 113.0) - 0.5;
  float d = hash2(frag * 1.37 + 17.0) + hash2(frag * 0.71 + 59.0) - 1.0;
  col += n * uGrain * 0.11 + d / 255.0;
  FRAG_OUT = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const HEADERS = {
  webgl2: {
    vertex: "#version 300 es\n#define ATTR in\n",
    fragment: "#version 300 es\nprecision highp float;\nout vec4 fragOut;\n#define FRAG_OUT fragOut\n",
  },
  webgl1: {
    vertex: "#define ATTR attribute\n",
    fragment:
      "#extension GL_OES_standard_derivatives : enable\n#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n#define FRAG_OUT gl_FragColor\n",
  },
};

const UNIFORMS = ["uRes", "uTime", "uShape", "uMotion", "uCount", "uThick", "uGlow", "uBlur", "uGrain", "uIntensity", "uAngle", "uSpread", "uSeed", "uShift", "uDpr", "uInk", "uBg", "uStops", "uStopCount"] as const;

export type LightRailsRenderer = {
  /** Draws one frame. `time` is in seconds of motion (already scaled by nothing: speed is applied here). */
  render(settings: LightRailsSettings, time: number): void;
  /** Sets the drawing buffer size in device pixels; `dpr` scales thickness and blur. */
  resize(width: number, height: number, dpr: number): void;
  readonly canvas: HTMLCanvasElement;
  /** Frees the program and buffers and releases the WebGL context. */
  dispose(): void;
};

type GL = WebGLRenderingContext | WebGL2RenderingContext;

function compile(gl: GL, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.warn("[light-rails]", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const toLinear = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

/** sRGB (0..1) to OKLab (Björn Ottosson's matrices). */
export function srgbToOklab([r, g, b]: [number, number, number]): [number, number, number] {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

/** A renderer on `canvas`, or null when WebGL is unavailable (the caller shows the CSS fallback). */
export function createLightRailsRenderer(canvas: HTMLCanvasElement, options: { preserveDrawingBuffer?: boolean } = {}): LightRailsRenderer | null {
  const attrs: WebGLContextAttributes = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: options.preserveDrawingBuffer ?? false, powerPreference: "high-performance" };
  let gl: GL | null = canvas.getContext("webgl2", attrs) as WebGL2RenderingContext | null;
  let kind: keyof typeof HEADERS = "webgl2";
  if (!gl) {
    gl = (canvas.getContext("webgl", attrs) ?? canvas.getContext("experimental-webgl", attrs)) as WebGLRenderingContext | null;
    kind = "webgl1";
    if (gl && !gl.getExtension("OES_standard_derivatives")) gl = null;
  }
  if (!gl) return null;
  const ctx = gl;
  const vs = compile(ctx, ctx.VERTEX_SHADER, HEADERS[kind].vertex + VERTEX);
  const fs = compile(ctx, ctx.FRAGMENT_SHADER, HEADERS[kind].fragment + FRAGMENT);
  const program = ctx.createProgram();
  if (!vs || !fs || !program) return null;
  ctx.attachShader(program, vs);
  ctx.attachShader(program, fs);
  ctx.linkProgram(program);
  if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.warn("[light-rails]", ctx.getProgramInfoLog(program));
    return null;
  }
  ctx.useProgram(program);

  const buffer = ctx.createBuffer();
  ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  const loc = ctx.getAttribLocation(program, "aPos");
  ctx.enableVertexAttribArray(loc);
  ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);

  const u = Object.fromEntries(UNIFORMS.map((name) => [name, ctx.getUniformLocation(program, name)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  let dpr = 1;
  const stops = new Float32Array(18);

  return {
    canvas,
    resize(width, height, ratio) {
      dpr = ratio;
      const w = Math.max(1, Math.round(width));
      const h = Math.max(1, Math.round(height));
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      ctx.viewport(0, 0, w, h);
    },
    render(s, time) {
      if (ctx.isContextLost()) return;
      const bg = parseHex(s.background) ?? [0, 0, 0];
      const colors = s.colors.slice(0, 6);
      stops.fill(0);
      colors.forEach((hex, i) => {
        const lab = srgbToOklab(parseHex(hex) ?? [1, 1, 1]);
        for (let k = 0; k < 3; k++) stops[i * 3 + k] = lab[k];
      });
      ctx.uniform2f(u.uRes, canvas.width, canvas.height);
      ctx.uniform1f(u.uTime, time);
      ctx.uniform1f(u.uShape, SHAPE_INDEX[s.shape]);
      ctx.uniform1f(u.uMotion, MOTION_INDEX[s.motion]);
      ctx.uniform1f(u.uCount, Math.round(s.rails));
      ctx.uniform1f(u.uThick, s.thickness);
      ctx.uniform1f(u.uGlow, s.glow);
      ctx.uniform1f(u.uBlur, s.blur);
      ctx.uniform1f(u.uGrain, s.grain);
      ctx.uniform1f(u.uIntensity, s.intensity);
      ctx.uniform1f(u.uAngle, (s.angle * Math.PI) / 180);
      ctx.uniform1f(u.uSpread, s.spread);
      ctx.uniform1f(u.uSeed, s.seed);
      ctx.uniform2f(u.uShift, s.x, s.y);
      ctx.uniform1f(u.uDpr, dpr);
      ctx.uniform1f(u.uInk, luminance(s.background) > 0.4 ? 1 : 0);
      ctx.uniform3f(u.uBg, toLinear(bg[0]), toLinear(bg[1]), toLinear(bg[2]));
      ctx.uniform3fv(u.uStops, stops);
      ctx.uniform1f(u.uStopCount, colors.length);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    },
    dispose() {
      ctx.deleteBuffer(buffer);
      ctx.deleteProgram(program);
      ctx.deleteShader(vs);
      ctx.deleteShader(fs);
      ctx.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** Motion time for a clock in seconds: the speed setting scales it, "still" freezes it. */
export function motionTime(settings: Pick<LightRailsSettings, "speed" | "motion">, seconds: number, stillAt = 3.2): number {
  return settings.motion === "still" ? stillAt : seconds * settings.speed;
}

/**
 * One frame on a fresh canvas of `width` × `height` device pixels (PNG export, thumbnails), or
 * null without WebGL. The context is released before returning; the pixels stay on a 2D copy.
 */
export function renderLightRailsImage(settings: LightRailsSettings, width: number, height: number, options: { time?: number; scale?: number } = {}): HTMLCanvasElement | null {
  const gpu = document.createElement("canvas");
  const renderer = createLightRailsRenderer(gpu, { preserveDrawingBuffer: true });
  if (!renderer) return null;
  renderer.resize(width, height, options.scale ?? Math.max(1, Math.min(width, height) / 720));
  renderer.render(settings, options.time ?? 3.2);
  const out = document.createElement("canvas");
  out.width = gpu.width;
  out.height = gpu.height;
  out.getContext("2d")?.drawImage(gpu, 0, 0);
  renderer.dispose();
  return out;
}
