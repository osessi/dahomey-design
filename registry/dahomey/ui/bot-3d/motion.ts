/**
 * The pure motion rules of the 3D bots: states, their targets, glides, blinks and the voice.
 * No three.js here: the rigs read the glided values this module computes.
 */

export const BOT3D_STATES = ["idle", "listening", "thinking", "speaking"] as const;
export type Bot3DState = (typeof BOT3D_STATES)[number];

export const BOT3D_KINDS = ["orb", "cube", "drone", "blob", "android", "capsule", "monitor", "kinetic"] as const;
export type Bot3DKind = (typeof BOT3D_KINDS)[number];

/**
 * Eye styles: Ifa's almonds, round, vertical pills, one visor band, small dots, blocky pixels,
 * one camera lens. Each body offers the styles that fit it (`BOT3D_EYES_FOR`).
 */
export const BOT3D_EYES = ["almond", "round", "pill", "visor", "dot", "pixel", "lens"] as const;
export type Bot3DEyes = (typeof BOT3D_EYES)[number];

/** What the head wears: nothing, a spring antenna, or headphones. */
export const BOT3D_ACCESSORIES = ["none", "antenna", "headphones"] as const;
export type Bot3DAccessory = (typeof BOT3D_ACCESSORIES)[number];

/** The eyes each body offers, the first being its default. */
export const BOT3D_EYES_FOR: Record<Bot3DKind, readonly Bot3DEyes[]> = {
  orb: ["almond", "round", "pill", "visor"],
  cube: ["almond", "round", "pill", "visor"],
  drone: ["almond", "round", "pill", "visor"],
  blob: ["round", "pill", "dot"],
  android: ["almond", "round", "pill", "visor", "dot"],
  capsule: ["round", "almond", "pill", "visor", "dot"],
  monitor: ["pixel", "round", "pill", "visor", "dot"],
  kinetic: ["lens", "round", "visor"],
};

/** The accessories each body offers, the first being its default. */
export const BOT3D_ACCESSORIES_FOR: Record<Bot3DKind, readonly Bot3DAccessory[]> = {
  orb: ["headphones", "none", "antenna"],
  cube: ["antenna", "none", "headphones"],
  drone: ["none", "antenna", "headphones"],
  blob: ["none", "antenna"],
  android: ["none", "antenna", "headphones"],
  capsule: ["none", "antenna", "headphones"],
  monitor: ["antenna", "none", "headphones"],
  kinetic: ["none"],
};

/** A look the body can wear: eyes and accessory it does not offer fall back to its defaults. */
export function fitLook(look: BotLook): BotLook {
  const eyes = BOT3D_EYES_FOR[look.kind].includes(look.eyes) ? look.eyes : BOT3D_EYES_FOR[look.kind][0]!;
  const accessory = BOT3D_ACCESSORIES_FOR[look.kind].includes(look.accessory) ? look.accessory : BOT3D_ACCESSORIES_FOR[look.kind][0]!;
  return { ...look, eyes, accessory, variant: Math.max(-1, Math.min(1, look.variant)) };
}

/** Everything that changes the geometry of a bot (colours and state do not). */
export interface BotLook {
  kind: Bot3DKind;
  eyes: Bot3DEyes;
  accessory: Bot3DAccessory;
  /** A small variation of proportions, -1..1. */
  variant: number;
}

export const lookKey = (l: BotLook) => `${l.kind}|${l.eyes}|${l.accessory}|${l.variant.toFixed(2)}`;

export type Vec2 = readonly [number, number];

/** What a state asks of a bot; `glide` moves the live values there. */
export interface MotionTarget {
  /** State weights, 0..1: exactly one is 1 once settled (idle is all zero). */
  listen: number;
  think: number;
  speak: number;
  /** Inner motion and light, 0..1. */
  energy: number;
  /** Lids: 1 open. */
  open: number;
  /** Smiling lower lids. */
  squint: number;
  /** Where the state looks (y up); `null` follows the pointer. */
  look: Vec2 | null;
}

const IDLE: MotionTarget = { listen: 0, think: 0, speak: 0, energy: 0, open: 1, squint: 0, look: null };

export const TARGETS: Record<Bot3DState, MotionTarget> = {
  idle: IDLE,
  listening: { ...IDLE, listen: 1, energy: 0.45, open: 1.08 },
  // Thinking looks up and aside, as people do.
  thinking: { ...IDLE, think: 1, energy: 0.8, open: 0.92, look: [0.45, 0.7] },
  speaking: { ...IDLE, speak: 1, energy: 0.55, squint: 0.2 },
};

/** The live values a frame reads. */
export interface Motion {
  listen: number;
  think: number;
  speak: number;
  energy: number;
  open: number;
  squint: number;
  look: [number, number];
  /** Pointer over the bot, 0..1. */
  hover: number;
}

export function initialMotion(): Motion {
  return { listen: 0, think: 0, speak: 0, energy: 0, open: 1, squint: 0, look: [0, 0], hover: 0 };
}

/** Duration of a state change, in ms. */
export const MOTION_MS = 520;
const TAU_MS = MOTION_MS / 5;
/** The eyes and head glide toward the pointer a little faster than states. */
const LOOK_TAU_MS = 110;
const SCALARS = ["listen", "think", "speak", "energy", "open", "squint"] as const;

/** Glides `cur` toward `target`, the look toward `look` and the hover toward `hover`; frame-rate independent. */
export function glide(cur: Motion, target: MotionTarget, look: Vec2, hover: number, dtMs: number): Motion {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / TAU_MS);
  const kl = 1 - Math.exp(-Math.max(0, dtMs) / LOOK_TAU_MS);
  const next: Motion = { ...cur, look: [...cur.look] };
  for (const key of SCALARS) next[key] = cur[key] + (target[key] - cur[key]) * k;
  next.look[0] = cur.look[0] + (look[0] - cur.look[0]) * kl;
  next.look[1] = cur.look[1] + (look[1] - cur.look[1]) * kl;
  next.hover = cur.hover + (hover - cur.hover) * kl;
  return next;
}

/** Look direction toward a point `dx, dy` (CSS px, y down) from the bot's centre; full turn at `reach` px. */
export function lookToward(dx: number, dy: number, reach = 360): Vec2 {
  const d = Math.hypot(dx, dy);
  if (d < 1) return [0, 0];
  const k = Math.min(1, d / reach);
  return [(dx / d) * k, (-dy / d) * k];
}

/** Where a bot looks: the state's own direction, else the pointer. */
export function lookFor(state: Bot3DState, pointer: Vec2): Vec2 {
  return TARGETS[state].look ?? pointer;
}

/** Without a pointer move for this long, the gaze relaxes to the centre. */
export const POINTER_IDLE_MS = 2600;

/**
 * A made-up voice level for the active states when no audio level is given: syllables while
 * speaking, a quieter murmur while listening, nothing otherwise.
 */
export function syntheticVoice(state: Bot3DState, t: number): number {
  const syllables = Math.abs(Math.sin(t * 8.3)) * Math.abs(Math.sin(t * 2.7 + 1.1));
  const phrase = 0.55 + 0.45 * Math.sin(t * 0.9);
  if (state === "speaking") return Math.min(1, (0.15 + 0.85 * syllables) * phrase + 0.05);
  if (state === "listening") return 0.2 + 0.5 * syllables * (0.6 + 0.4 * Math.sin(t * 1.7));
  return 0;
}

/** Delay before the next blink; one blink in five is a double blink. */
export function nextBlinkMs(rng: () => number): number {
  return 2800 + rng() * 4800;
}
export const BLINK_MS = 150;

/** Lids during a blink started `ms` ago (1 open, 0 shut); quick close, slower open. */
export function blinkLids(ms: number): number {
  if (ms < 0 || ms >= BLINK_MS) return 1;
  const t = ms / BLINK_MS;
  return t < 0.4 ? 1 - t / 0.4 : (t - 0.4) / 0.6;
}

/** A click: happy eyes and a hop for this long. */
export const HAPPY_MS = 1100;

/** Happy weight and hop height `ms` after a click. */
export function happyAt(ms: number): { happy: number; hop: number; squash: number } {
  if (ms < 0 || ms >= HAPPY_MS) return { happy: 0, hop: 0, squash: 0 };
  const happy = Math.min(1, ms / 90, (HAPPY_MS - ms) / 200);
  // One hop with a small settle: anticipation squash, flight, landing squash.
  const t = ms / 1000;
  const hop = t < 0.42 ? Math.sin((t / 0.42) * Math.PI) * 0.22 : Math.sin(((t - 0.42) / 0.25) * Math.PI) * 0.03 * Math.max(0, 1 - (t - 0.42) / 0.25);
  const squash =
    t < 0.08 ? -Math.sin((t / 0.08) * Math.PI) * 0.06 : t > 0.4 && t < 0.52 ? -Math.sin(((t - 0.4) / 0.12) * Math.PI) * 0.07 : 0;
  return { happy, hop: Math.max(0, hop), squash };
}

/** A critically under-damped spring step (secondary motion: antennas, rings). */
export function spring(x: number, v: number, target: number, dt: number, stiffness = 90, damping = 9): [number, number] {
  const a = -stiffness * (x - target) - damping * v;
  const nv = v + a * dt;
  return [x + nv * dt, nv];
}
