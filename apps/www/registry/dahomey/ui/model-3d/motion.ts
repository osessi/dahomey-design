/**
 * The pure rules of a 3D model: how it is shown (live, still or a picture), what its named
 * parts do (read from the .glb's node extras), and the motion of the whole model (pointer
 * tilt, drag with inertia, the idle sway). No three.js here.
 */

/** Material looks: the model as authored, or every themed part matte, glossy, glass, silver; clay greys everything. */
export const MODEL3D_PRESETS = ["auto", "matte", "glossy", "glass", "silver", "clay"] as const;
export type Model3DPreset = (typeof MODEL3D_PRESETS)[number];

export const isPreset = (value: unknown): value is Model3DPreset => typeof value === "string" && (MODEL3D_PRESETS as readonly string[]).includes(value);

/** How a model is shown: animated, one still frame (reduced motion), or its picture (no WebGL). */
export type RenderMode = "live" | "still" | "fallback";

export function renderMode({ webgl, reduced, failed }: { webgl: boolean; reduced: boolean; failed: boolean }): RenderMode {
  if (!webgl || failed) return "fallback";
  return reduced ? "still" : "live";
}

/** WebGL2 is available: a throwaway context, released at once. */
export function hasWebGL2(doc: Pick<Document, "createElement"> | undefined = typeof document === "undefined" ? undefined : document): boolean {
  if (!doc) return false;
  try {
    const canvas = doc.createElement("canvas") as HTMLCanvasElement;
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export type Vec3 = [number, number, number];

export const HOVER_KINDS = ["rotate", "translate", "scale", "spin", "pulse"] as const;
export type HoverKind = (typeof HOVER_KINDS)[number];
export const IDLE_KINDS = ["spin", "float", "sway", "blink"] as const;
export type IdleKind = (typeof IDLE_KINDS)[number];

/** What one named node does, from its glTF extras (see three/lib/dh3d.py). */
export interface PartSpec {
  hover?: { kind: HoverKind; axis: Vec3; amount: number };
  idle?: { kind: IdleKind; speed: number; axis: Vec3; amount: number };
  /** Moves toward the pointer by up to this many units (eyes). */
  look?: number;
}

const num = (v: unknown, fallback: number, lo = -50, hi = 50) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;

function axisOf(v: unknown, fallback: Vec3 = [0, 1, 0]): Vec3 {
  if (!Array.isArray(v) || v.length !== 3 || !v.every((n) => typeof n === "number" && Number.isFinite(n))) return fallback;
  const len = Math.hypot(v[0], v[1], v[2]);
  // Scale axes keep their length: it weights each direction.
  return len > 1e-6 ? [v[0], v[1], v[2]] : fallback;
}

const unit = (v: Vec3): Vec3 => {
  const len = Math.hypot(...v) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
};

/** The part a node's extras describe, or null when it does nothing. Unknown values are ignored. */
export function readPart(extras: unknown): PartSpec | null {
  if (!extras || typeof extras !== "object") return null;
  const e = extras as Record<string, unknown>;
  const part: PartSpec = {};
  if ((HOVER_KINDS as readonly unknown[]).includes(e.d3_hover)) {
    const kind = e.d3_hover as HoverKind;
    const axis = axisOf(e.d3_axis);
    part.hover = { kind, axis: kind === "scale" ? axis : unit(axis), amount: num(e.d3_amount, 0, -10, 10) };
  }
  if ((IDLE_KINDS as readonly unknown[]).includes(e.d3_idle)) {
    part.idle = { kind: e.d3_idle as IdleKind, speed: num(e.d3_speed, 1, 0, 20), axis: unit(axisOf(e.d3_idle_axis)), amount: num(e.d3_idle_amount, 0, -10, 10) };
  }
  if (typeof e.d3_look === "number" && Number.isFinite(e.d3_look) && e.d3_look > 0) part.look = Math.min(1, e.d3_look);
  return part.hover || part.idle || part.look ? part : null;
}

/** The model's resting turn (radians) from the root's extras; 0 when absent. */
export const restingYaw = (extras: unknown) => num((extras as Record<string, unknown> | null)?.d3_yaw, 0, -Math.PI * 2, Math.PI * 2);

/** Moves `value` toward `target` with a time constant of `tauMs` (frame-rate independent). */
export function approach(value: number, target: number, dtMs: number, tauMs = 160): number {
  if (dtMs <= 0) return value;
  return target + (value - target) * Math.exp(-dtMs / tauMs);
}

/** A struck part: a damped ring, starting at 0, decaying in about a second. */
export function pulseAt(ms: number, amount: number): number {
  if (ms < 0 || ms > 1400) return 0;
  const t = ms / 1000;
  return amount * Math.sin(t * 26) * Math.exp(-t * 4.2);
}

/** Rotation of the whole model: drag, inertia and the pointer's tilt. */
export interface Spin {
  /** Turn added by the visitor (radians around the up axis) and its speed (rad/s). */
  yaw: number;
  vyaw: number;
  /** Tilt toward the pointer, glided: x up/down, y left/right (radians). */
  tiltX: number;
  tiltY: number;
}

export const initialSpin = (): Spin => ({ yaw: 0, vyaw: 0, tiltX: 0, tiltY: 0 });

/** Radians per CSS pixel dragged. */
export const DRAG_RAD_PER_PX = 0.012;
/** Inertia: the speed halves in about this long. */
const FRICTION_MS = 260;
/** The largest tilt toward the pointer. */
export const MAX_TILT = 0.16;

/** A drag of `dx` CSS pixels over `dtMs`: the model turns with the pointer and keeps its speed. */
export function drag(s: Spin, dx: number, dtMs: number): Spin {
  const d = dx * DRAG_RAD_PER_PX;
  const v = dtMs > 0 ? d / (dtMs / 1000) : s.vyaw;
  // Average the speed a little so a jittery last event does not decide the throw.
  return { ...s, yaw: s.yaw + d, vyaw: Math.max(-14, Math.min(14, s.vyaw * 0.4 + v * 0.6)) };
}

/** After release: the turn coasts and slows down. */
export function coast(s: Spin, dtMs: number): Spin {
  if (dtMs <= 0) return s;
  const vyaw = Math.abs(s.vyaw) < 0.02 ? 0 : s.vyaw * Math.pow(0.5, dtMs / FRICTION_MS);
  return { ...s, yaw: s.yaw + ((s.vyaw + vyaw) / 2) * (dtMs / 1000), vyaw };
}

/**
 * Tilt toward a pointer at (`px`, `py`) relative to the model's centre, in units of its half
 * size (so ±1 at the edges); `null` when the pointer is away.
 */
export function tiltToward(s: Spin, pointer: readonly [number, number] | null, dtMs: number): Spin {
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const tx = pointer ? clamp(pointer[1]) * MAX_TILT * 0.7 : 0;
  const ty = pointer ? clamp(pointer[0]) * MAX_TILT : 0;
  return { ...s, tiltX: approach(s.tiltX, tx, dtMs, 220), tiltY: approach(s.tiltY, ty, dtMs, 220) };
}

/** The idle sway of the whole model (radians): slow, small, never quite repeating. */
export const idleSway = (t: number) => Math.sin(t * 0.45) * 0.09 + Math.sin(t * 0.17 + 1.3) * 0.05;

/** The whole model at rest: nothing moves (no drag speed, tilt settled). */
export const settled = (s: Spin) => Math.abs(s.vyaw) < 0.02 && Math.abs(s.tiltX) < 1e-3 && Math.abs(s.tiltY) < 1e-3;
