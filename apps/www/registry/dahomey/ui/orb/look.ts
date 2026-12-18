/*
 * Ported from github.com/osessi/ifa apps/desktop/src/orb/look.ts
 * Copyright 2026 Sêssi (github.com/osessi)
 * Licensed under the Apache License, Version 2.0: http://www.apache.org/licenses/LICENSE-2.0
 */

/**
 * The orb's look: the only place with its colours (linear RGB) and the pure rules of its
 * motion. The shader (`shaders.ts`) only reads the uniforms computed here.
 */

export const ORB_STATES = [
  "sleeping",
  "listening",
  "thinking",
  "consulting",
  "acting",
  "confirming",
  "speaking",
] as const;
export type OrbState = (typeof ORB_STATES)[number];

export type Rgb = readonly [number, number, number];
/** A direction for the eyes and the tilt, x right, y up, length ≤ 1. */
export type Vec2 = readonly [number, number];

export const toLinear = (c: number): number =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toSrgb = (c: number): number =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

function hex(h: string): Rgb {
  const n = parseInt(h.slice(1), 16);
  return [toLinear((n >> 16) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
}

/** Reads a computed CSS colour (`rgb()`, `rgba()`, `color(srgb|display-p3 …)`) as linear RGB. */
export function parseCssRgb(css: string): Rgb | null {
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(css);
  if (rgb) return [toLinear(+rgb[1]! / 255), toLinear(+rgb[2]! / 255), toLinear(+rgb[3]! / 255)];
  const fn = /^color\((?:srgb|display-p3)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(css);
  if (fn) return [toLinear(+fn[1]!), toLinear(+fn[2]!), toLinear(+fn[3]!)];
  return null;
}

/** CSS colour of a linear RGB triple (for the no-WebGL fallback). */
export function toCss(c: Rgb, alpha = 1): string {
  const [r, g, b] = c.map((v) => Math.round(toSrgb(Math.min(1, Math.max(0, v))) * 255));
  return `rgb(${r} ${g} ${b} / ${alpha})`;
}

/** A lighter second ink for a single colour. */
export const lighten = (c: Rgb): Rgb => [
  c[0] + (1 - c[0]) * 0.45,
  c[1] + (1 - c[1]) * 0.45,
  c[2] + (1 - c[2]) * 0.45,
];

/** The nebula's two inks of the default theme (latérite primary and brand-2). */
export const DEFAULT_INKS: readonly [Rgb, Rgb] = [hex("#e0692b"), hex("#6f60e6")];

/**
 * The sphere's two inks from the theme's computed `--primary` and `--brand-2` colours;
 * the default inks when unreadable, a lightened primary when there is no second colour.
 */
export function inksFromCss(primary: string, second: string): readonly [Rgb, Rgb] {
  const a1 = parseCssRgb(primary.trim());
  if (!a1) return DEFAULT_INKS;
  return [a1, parseCssRgb(second.trim()) ?? lighten(a1)];
}

/** Eye styles: almonds with pupils, soft almonds (default), vertical pills. */
export const EYES = ["almond", "soft", "pills"] as const;
export type EyeStyle = (typeof EYES)[number];

/** At rest: slow breathing (default), or still with only the eyes blinking (Ifa `orb.rest`). */
export const REST_MODES = ["breathe", "still"] as const;
export type RestMode = (typeof REST_MODES)[number];

/** Named sphere palettes: the nebula's two inks (sRGB hex). No gold. */
export const PALETTES = {
  // The Ifa look; Ifa's brass second ink is replaced by a sky blue.
  indigo: ["#5b5bd6", "#62b0ff"],
  violet: ["#7c4dff", "#d08cff"],
  blue: ["#2f7bf5", "#7fd0ff"],
  laterite: ["#e0662f", "#ff9f6e"],
  kente: ["#2a9d62", "#f07a3c"],
  ouidah: ["#3172e0", "#36b5a8"],
} as const satisfies Record<string, readonly [string, string]>;
export type PaletteName = keyof typeof PALETTES;
export const PALETTE_NAMES = Object.keys(PALETTES) as PaletteName[];
/** A named palette, the theme's colours (`--primary`, `--brand-2`), or two hex colours. */
export type OrbPalette = PaletteName | "theme" | readonly [string, string];

/** `#rgb` or `#rrggbb` as linear RGB; `null` for anything else. */
export function parseHex(css: string): Rgb | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(css.trim());
  if (!m) return null;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join("") : m[1]!;
  return hex(`#${h}`);
}

const inksOf = (pair: readonly [string, string]): readonly [Rgb, Rgb] | null => {
  const a = parseHex(pair[0]);
  const b = parseHex(pair[1]);
  return a && b ? [a, b] : null;
};
const INDIGO_INKS = inksOf(PALETTES.indigo)!;

/**
 * The sphere's two inks for a palette: the theme's (`themeInks`) for `"theme"` or none, the
 * named or given colours otherwise, indigo when a name or colour is invalid.
 */
export function resolvePalette(
  palette: OrbPalette | undefined,
  themeInks: readonly [Rgb, Rgb],
): readonly [Rgb, Rgb] {
  if (palette === undefined || palette === "theme") return themeInks;
  if (typeof palette === "string") {
    return Object.hasOwn(PALETTES, palette) ? inksOf(PALETTES[palette])! : INDIGO_INKS;
  }
  return (Array.isArray(palette) && palette.length === 2 && inksOf(palette)) || INDIGO_INKS;
}

/** The palettes `drift` glides through, back to the first after the last. */
export const DRIFT_CYCLE = ["indigo", "violet", "blue"] as const satisfies readonly PaletteName[];
/** Duration of one leg of the drift (a full cycle is three legs, 30 s). */
export const DRIFT_LEG_MS = 10_000;
const DRIFT_INKS = DRIFT_CYCLE.map((name) => inksOf(PALETTES[name])!);
const smoothstep = (x: number) => x * x * (3 - 2 * x);
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/**
 * The drifting inks after `ms` of drift: each leg eases (smoothstep) from one palette of
 * `DRIFT_CYCLE` to the next. Pure and periodic; frozen on the first palette when `reduced`.
 */
export function driftInks(ms: number, reduced = false): readonly [Rgb, Rgb] {
  const n = DRIFT_INKS.length;
  if (reduced || !Number.isFinite(ms)) return DRIFT_INKS[0]!;
  const legs = ms / DRIFT_LEG_MS;
  const leg = ((Math.floor(legs) % n) + n) % n;
  const t = smoothstep(legs - Math.floor(legs));
  const from = DRIFT_INKS[leg]!;
  const to = DRIFT_INKS[(leg + 1) % n]!;
  return [mixRgb(from[0], to[0], t), mixRgb(from[1], to[1], t)];
}

const NEUTRAL: Rgb = [1, 1, 1];
const BLUE = hex("#4aa3ff");
const VIOLET = hex("#a477ff");
/** Thinking and consulting: a cool teal (Ifa used amber; no gold here). */
const TEAL = hex("#1fcfb4");
const RED = hex("#ff4a4a");
/** Confirming: a fresh green (Ifa used brass). */
const GREEN = hex("#4cd964");
/** The agumaga beads of a consultation: cool silver, lit by the shader's specular highlight. */
export const BEAD = hex("#b4bcc8");
/** Dark of the pupils and of the Du marks. */
export const PUPIL = hex("#07070b");

/** What a state asks of the orb; `stepToward` glides the uniforms there. */
export interface OrbTarget {
  /** Inner flow speed and brightness, 0..1. */
  energy: number;
  /** Living contour (follows the voice level), 0 = calm round contour. */
  wob: number;
  /** State tone: iris ring, and a slight tint of the rim and glow. */
  tone: Rgb;
  toneAmt: number;
  /** Coloured iris ring around the pupils. */
  iris: number;
  /** Four Du-like marks turning in the iris, and their speed (rad/s). */
  marks: number;
  markSpeed: number;
  /** Lids: 1 open, 0 closed. */
  open: number;
  /** Smiling lower lids. */
  squint: number;
  /** Where the state looks (y up); `null` follows the pointer. */
  look: Vec2 | null;
  /** Darkening and saturation. */
  dim: number;
  sat: number;
  /** The agumaga beads orbiting (consultation). */
  beads: number;
  /** Short arcs of the state's colour racing round the sphere (acting). */
  sparks: number;
}

const REST: OrbTarget = {
  energy: 0,
  wob: 0,
  tone: NEUTRAL,
  toneAmt: 0,
  iris: 0,
  marks: 0,
  markSpeed: 0,
  open: 1,
  squint: 0,
  look: null,
  dim: 0,
  sat: 1,
  beads: 0,
  sparks: 0,
};

const THINKING: OrbTarget = {
  ...REST,
  energy: 0.75,
  wob: 1,
  tone: TEAL,
  toneAmt: 1,
  iris: 1,
  marks: 1,
  markSpeed: 2.2,
  look: [0.3, 0.8],
};

export const LOOKS: Record<OrbState, OrbTarget> = {
  sleeping: REST,
  listening: { ...REST, energy: 0.45, wob: 1, tone: BLUE, toneAmt: 1, iris: 1 },
  speaking: { ...REST, energy: 0.55, wob: 1, tone: VIOLET, toneAmt: 1, iris: 1, squint: 0.22 },
  thinking: THINKING,
  consulting: { ...THINKING, beads: 1 },
  acting: {
    ...REST,
    energy: 0.5,
    wob: 1,
    tone: RED,
    toneAmt: 1,
    iris: 1,
    marks: 1,
    markSpeed: 1.4,
    squint: 0.15,
    look: [1, -0.2],
    sparks: 1,
  },
  // The eyes look down, toward where a confirmation card usually is (`lookAt`).
  confirming: { ...REST, energy: 0.35, wob: 0.5, tone: GREEN, toneAmt: 0.8, iris: 1 },
};

/** Where the eyes look: the state's own direction, down while confirming, else the pointer. */
export function lookAt(state: OrbState, cursor: Vec2): Vec2 {
  if (state === "confirming") return [0, -0.7];
  return LOOKS[state].look ?? cursor;
}

/** Look direction toward a point `dx, dy` (CSS px, y down) from the orb's centre. */
export function lookToward(dx: number, dy: number): Vec2 {
  const d = Math.hypot(dx, dy);
  if (d < 1) return [0, 0];
  const k = Math.min(1, d / 320);
  return [(dx / d) * k, (-dy / d) * k];
}

/** Without a pointer move for this long, the eyes relax back to the centre. */
export const POINTER_IDLE_MS = 2500;

/** A made-up voice level driving the living contour in the active states, none at rest. */
export function voiceTarget(state: OrbState, t: number): number {
  const syllables = Math.abs(Math.sin(t * 8.3)) * Math.abs(Math.sin(t * 2.7 + 1.1));
  switch (state) {
    case "listening":
      return 0.3 + 0.4 * syllables;
    case "speaking":
      return 0.35 + 0.5 * syllables;
    case "thinking":
    case "consulting":
      return 0.25 + 0.1 * Math.sin(t * 2.1);
    case "acting":
      return 0.2;
    case "confirming":
      return 0.1;
    default:
      return 0;
  }
}

/** Uniform values the shader reads (the glided state). */
export interface OrbUniforms extends Omit<OrbTarget, "look" | "tone"> {
  tone: [number, number, number];
  look: [number, number];
}

export function initialUniforms(): OrbUniforms {
  return { ...REST, tone: [...REST.tone], look: [0, 0] };
}

/** The uniforms of a state once its glide is over (the eyes on the state's own look, else centred). */
export function settledUniforms(state: OrbState): OrbUniforms {
  const t = LOOKS[state];
  const { look: _look, tone, ...rest } = t;
  void _look;
  return { ...rest, tone: [...tone], look: [...lookAt(state, [0, 0])] };
}

/** Duration (ms) of a state change. */
export const ORB_MOTION_MS = 600;
/** Time constant of every glide: a state change settles (< 0.3 %) within `ORB_MOTION_MS`. */
const TAU_MS = ORB_MOTION_MS / 6;
const EPS = 0.004;
const SCALARS = [
  "energy",
  "wob",
  "toneAmt",
  "iris",
  "marks",
  "markSpeed",
  "open",
  "squint",
  "dim",
  "sat",
  "beads",
  "sparks",
] as const;

/** Glides `cur` toward `target` (and the eyes toward `look`) over `dtMs`; frame-rate independent. */
export function stepToward(cur: OrbUniforms, target: OrbTarget, look: Vec2, dtMs: number): OrbUniforms {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / TAU_MS);
  const next = {
    ...cur,
    tone: [...cur.tone] as [number, number, number],
    look: [...cur.look] as [number, number],
  };
  for (const key of SCALARS) next[key] = cur[key] + (target[key] - cur[key]) * k;
  for (let i = 0; i < 3; i++) next.tone[i] = cur.tone[i]! + (target.tone[i]! - cur.tone[i]!) * k;
  for (let i = 0; i < 2; i++) next.look[i] = cur.look[i]! + (look[i]! - cur.look[i]!) * k;
  return next;
}

/** True once a glide has nothing visible left to do. */
export function isSettled(cur: OrbUniforms, target: OrbTarget, look: Vec2): boolean {
  return (
    SCALARS.every((key) => Math.abs(target[key] - cur[key]) < EPS) &&
    cur.tone.every((c, i) => Math.abs(target.tone[i]! - c) < EPS) &&
    cur.look.every((c, i) => Math.abs(look[i]! - c) < EPS)
  );
}

/** States that animate continuously; the resting orb only breathes. */
export function isAnimated(state: OrbState, reduced: boolean): boolean {
  return !reduced && state !== "sleeping";
}

/** Delay before the next blink. */
export const nextBlinkMs = (rng: () => number): number => 3500 + rng() * 5500;
export const BLINK_MS = 180;
/** A click on the orb: happy eyes ^ ^ with a small bounce. */
export const HAPPY_MS = 1300;

/** Frame-rate cap while animating. */
export const ACTIVE_FPS = 60;
/** Frame-rate cap of glides, blinks and happy eyes in a still state. */
export const GLIDE_FPS = 60;
/** Frame-rate cap of the slow breathing at rest. */
export const REST_FPS = 20;

/** True when the resting orb breathes (slow scale). */
export function isBreathing(state: OrbState, rest: RestMode, reduced: boolean): boolean {
  return !reduced && state === "sleeping" && rest === "breathe";
}

/**
 * Continuous frame rate of a state (0: frames only while something glides, blinks or is happy).
 * At rest the orb renders at `REST_FPS` while it breathes or its inks drift, not at all when still.
 */
export function frameCap(
  state: OrbState,
  reduced: boolean,
  rest: RestMode = "breathe",
  drift = false,
): number {
  if (isAnimated(state, reduced)) return ACTIVE_FPS;
  if (reduced) return 0;
  return rest === "breathe" || drift ? REST_FPS : 0;
}
