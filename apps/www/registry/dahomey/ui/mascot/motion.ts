import { MOOD_ID, type MascotMood } from "./types";

/*
 * The springs, blink, petting, poke and fling physics follow Hairline Mascots — Free Starter
 * (@hairline/mascot), https://hairlineui.com/mascots · MIT License · Copyright (c) Hairline UI.
 * Changes (Dahomey Design): extracted as pure state for a shared stage; body language per mood
 * (sway, hops, droop, a wave); a settled still frame for reduced motion.
 */

export class Spring {
  x = 0;
  v = 0;
  target = 0;
  constructor(
    readonly k: number,
    readonly c: number,
  ) {}
  step(dt: number) {
    this.v += (-this.k * (this.x - this.target) - this.c * this.v) * dt;
    this.x += this.v * dt;
  }
  settle() {
    this.x = this.target;
    this.v = 0;
  }
}

/** Pokes within this window that make the mascot grumpy for a while. */
export const POKES_TO_GRUMPY = 4;
export const POKE_WINDOW_MS = 2200;
export const GRUMPY_MS = 3400;

/** How each mood holds the body: a lean, a sway, a sink, hops, the arm. */
export interface MoodPose {
  tilt: number;
  sway: number;
  swayHz: number;
  sink: number;
  hopEvery: number;
  wave: number;
  breathe: number;
  follows: boolean;
}

export const MOOD_POSE: Record<MascotMood, MoodPose> = {
  idle: { tilt: 0, sway: 0, swayHz: 0, sink: 0, hopEvery: 0, wave: 0, breathe: 1, follows: true },
  happy: { tilt: 0, sway: 0.07, swayHz: 0.9, sink: 0, hopEvery: 0, wave: 0, breathe: 1, follows: true },
  thinking: { tilt: 0.1, sway: 0.02, swayHz: 0.35, sink: 0, hopEvery: 0, wave: 0, breathe: 0.8, follows: false },
  sleepy: { tilt: 0.13, sway: 0.025, swayHz: 0.22, sink: 0.03, hopEvery: 0, wave: 0, breathe: 2.2, follows: false },
  surprised: { tilt: 0, sway: 0, swayHz: 0, sink: -0.02, hopEvery: 0, wave: 0, breathe: 0.6, follows: true },
  love: { tilt: 0, sway: 0.09, swayHz: 0.6, sink: 0, hopEvery: 0, wave: 0, breathe: 1, follows: true },
  sad: { tilt: -0.07, sway: 0, swayHz: 0, sink: 0.04, hopEvery: 0, wave: 0, breathe: 0.7, follows: false },
  excited: { tilt: 0, sway: 0.05, swayHz: 1.6, sink: 0, hopEvery: 0.85, wave: 0, breathe: 1, follows: true },
  waving: { tilt: -0.04, sway: 0.03, swayHz: 1.1, sink: 0, hopEvery: 0, wave: 1, breathe: 1, follows: true },
  grumpy: { tilt: 0, sway: 0, swayHz: 0, sink: 0.01, hopEvery: 0, wave: 0, breathe: 0.8, follows: true },
};

/** One mascot's animated state: the starter's springs and counters, plus mood body language. */
export class MascotMotion {
  lookX = new Spring(85, 14);
  lookY = new Spring(85, 14);
  tilt = new Spring(140, 14);
  jumpY = new Spring(210, 15);
  squash = new Spring(280, 16);
  stretchX = new Spring(220, 15);
  stretchY = new Spring(220, 15);
  wave = new Spring(60, 11);
  time = 1.2;
  wobbleAmp = 0;
  wobblePhase = 0;
  blink = 0;
  blinkPhase = 0;
  nextBlink = 2.6;
  petHappy = 0;
  petStrength = 0;
  rub = 0;
  flush = 0;
  grumpyUntil = 0;
  petPos: [number, number] = [0, 0];
  petDir: [number, number] = [0, 0];
  pokes: number[] = [];
  down = false;
  start: { x: number; y: number } | null = null;
  lastPet: { x: number; y: number } | null = null;
  moved = 0;
  mood: MascotMood = "idle";
  moodMix = 0;
  hopClock = 0;

  /** The mood shown now: a few pokes in a row override it with « grumpy ». */
  activeMood(now: number): MascotMood {
    return this.grumpyUntil > now ? "grumpy" : this.mood;
  }

  setMood(mood: MascotMood) {
    if (mood === this.mood) return;
    this.mood = mood;
    this.moodMix = 0;
    this.hopClock = 0;
    if (mood === "surprised") {
      this.jumpY.v += 1.25;
      this.squash.v -= 3;
    }
  }

  /** The pointer moved: `lx`, `ly` in the mascot's box, -1..1 (y up); `dx`, `dy` to its centre in pixels. */
  pointer(lx: number, ly: number, gazeX: number, gazeY: number, follow: boolean, interactive: boolean) {
    const pose = MOOD_POSE[this.mood];
    if (follow && pose.follows) {
      this.lookX.target = gazeX;
      this.lookY.target = gazeY;
    }
    if (!interactive) return;
    // Petting: stroking across the body sweeps the fur and makes it happy.
    if (lx * lx + ly * ly < 0.55 && !this.down && this.lastPet) {
      const vx = lx - this.lastPet.x;
      const vy = ly - this.lastPet.y;
      const sp = Math.hypot(vx, vy);
      if (sp > 0.008 && sp < 0.28) {
        this.rub = Math.min(1.6, this.rub + sp * 2.2);
        this.petPos = [lx * 0.68, ly * 0.68];
        this.petDir = [this.petDir[0] * 0.5 + (vx / sp) * 1.2, this.petDir[1] * 0.5 + (vy / sp) * 1.2];
        this.petStrength = Math.min(1, this.petStrength + 0.35);
        if (this.rub > 0.52) {
          this.petHappy = Math.min(1, this.petHappy + 0.14);
          this.tilt.target = lx * 0.16;
        }
      }
    }
    this.lastPet = { x: lx, y: ly };
  }

  /** The pointer left the page or went still: eyes come back to the front. */
  rest() {
    this.lookX.target = 0;
    this.lookY.target = 0;
    this.lastPet = null;
  }

  /** A press on the mascot: squish, hop, wobble; a few in a row make it grumpy. */
  press(lx: number, ly: number, now: number) {
    this.down = true;
    this.start = { x: lx, y: ly };
    this.moved = 0;
    this.squash.target = -0.14;
    this.squash.v -= 5.0;
    this.jumpY.v += 0.85;
    this.wobbleAmp = Math.min(1.4, this.wobbleAmp + 1.0);
    this.pokes = this.pokes.filter((t) => now - t < POKE_WINDOW_MS);
    this.pokes.push(now);
    if (this.pokes.length >= POKES_TO_GRUMPY) {
      this.pokes = [];
      this.grumpyUntil = now + GRUMPY_MS;
    }
  }

  /** Dragging while pressed stretches the body towards the pointer. */
  drag(lx: number, ly: number) {
    if (!this.down || !this.start) return;
    const dx = lx - this.start.x;
    const dy = ly - this.start.y;
    this.moved = Math.max(this.moved, Math.hypot(dx, dy));
    this.stretchX.target = Math.max(-0.52, Math.min(0.52, dx * 0.7));
    this.stretchY.target = Math.max(-0.46, Math.min(0.52, dy * 0.7));
    this.tilt.target = -this.stretchX.target * 0.4;
  }

  /** Released: a fling springs back with a wobble. */
  release() {
    if (!this.down) return;
    this.down = false;
    if (this.moved > 0.16) {
      this.squash.v += 4.5;
      this.wobbleAmp = 1.3;
    }
    this.stretchX.target = 0;
    this.stretchY.target = 0;
    this.squash.target = 0;
    this.tilt.target = 0;
    this.start = null;
  }

  /** Advances by `dt` seconds. `random` drives the blinks. */
  step(dt: number, now: number, random: () => number = Math.random) {
    const mood = this.activeMood(now);
    const pose = MOOD_POSE[mood];
    this.time += dt;
    this.moodMix = Math.min(1, this.moodMix + dt * 1.6);
    this.nextBlink -= dt;
    if (this.nextBlink <= 0) {
      this.nextBlink = 2.6 + random() * 3.4;
      this.blinkPhase = 0.001;
    }
    if (this.blinkPhase > 0) {
      this.blinkPhase += dt * 7.5;
      if (this.blinkPhase >= Math.PI) {
        this.blinkPhase = 0;
        this.blink = 0;
      } else this.blink = Math.sin(this.blinkPhase);
    }
    this.rub = Math.max(0, this.rub - dt * 0.7);
    if (this.rub < 0.25) {
      this.petHappy = Math.max(0, this.petHappy - dt * 1.4);
      if (!this.down) this.tilt.target = pose.tilt + Math.sin(this.time * pose.swayHz * Math.PI * 2) * pose.sway;
    }
    if (!pose.follows) {
      this.lookX.target = 0;
      this.lookY.target = mood === "sad" ? -0.3 : 0;
    }
    if (pose.hopEvery > 0) {
      this.hopClock += dt;
      if (this.hopClock >= pose.hopEvery) {
        this.hopClock -= pose.hopEvery;
        this.jumpY.v += 1.05;
        this.squash.v -= 2.2;
      }
    }
    this.jumpY.target = -pose.sink;
    this.wave.target = pose.wave;
    this.petStrength *= Math.exp(-dt * 2.2);
    this.wobbleAmp *= Math.exp(-dt * 4.2);
    this.wobblePhase += dt * 12;
    const wantFlush = mood === "grumpy" ? 1 : 0;
    this.flush += (wantFlush - this.flush) * Math.min(1, dt * 6);
    for (const s of [this.lookX, this.lookY, this.tilt, this.jumpY, this.squash, this.stretchX, this.stretchY, this.wave]) s.step(dt);
  }

  /** A still frame of the mood, every spring at rest: reduced motion and PNG exports. */
  settle(now: number) {
    const mood = this.activeMood(now);
    const pose = MOOD_POSE[mood];
    this.time = 1.2;
    this.moodMix = 1;
    this.blink = 0;
    this.blinkPhase = 0;
    this.wobbleAmp = 0;
    this.petStrength = 0;
    this.petHappy = 0;
    this.flush = mood === "grumpy" ? 1 : 0;
    this.lookX.target = 0;
    this.lookY.target = mood === "sad" ? -0.3 : 0;
    this.tilt.target = pose.tilt;
    this.jumpY.target = -pose.sink;
    this.wave.target = pose.wave;
    this.squash.target = 0;
    this.stretchX.target = 0;
    this.stretchY.target = 0;
    for (const s of [this.lookX, this.lookY, this.tilt, this.jumpY, this.squash, this.stretchX, this.stretchY, this.wave]) s.settle();
  }

  /** Breathing, from the clock. */
  breath(still: boolean) {
    if (still) return 0;
    const pose = MOOD_POSE[this.mood];
    return Math.sin(this.time * (pose.breathe > 1.5 ? 1.3 : 2.55)) * 0.015 * pose.breathe;
  }
}

/** The head's rotation as a column-major 3×3 matrix (the starter's yaw, pitch and roll). */
export function rotationMatrix(tilt: number, lookX: number, lookY: number, out = new Float32Array(9)): Float32Array {
  const c1 = Math.cos(-tilt);
  const s1 = Math.sin(-tilt);
  const c2 = Math.cos(-lookX * 0.34);
  const s2 = Math.sin(-lookX * 0.34);
  const c3 = Math.cos(lookY * 0.22);
  const s3 = Math.sin(lookY * 0.22);
  out[0] = c2 * c1;
  out[1] = c3 * -s1 + s3 * (-s2 * c1);
  out[2] = -s3 * -s1 + c3 * (-s2 * c1);
  out[3] = c2 * s1;
  out[4] = c3 * c1 + s3 * (-s2 * s1);
  out[5] = -s3 * c1 + c3 * (-s2 * s1);
  out[6] = s2;
  out[7] = s3 * c2;
  out[8] = c3 * c2;
  return out;
}

export type Rgb = [number, number, number];

/** The light accent of a colour (the starter's formula). */
export const accentOf = (c: Rgb): Rgb => [Math.min(1, c[0] * 0.55 + 0.45), Math.min(1, c[1] * 0.55 + 0.45), Math.min(1, c[2] * 0.55 + 0.45)];

/** The dark pattern colour of a body colour: deep and warm, never black. */
export const darkOf = (c: Rgb): Rgb => [c[0] * 0.26 + 0.05, c[1] * 0.22 + 0.035, c[2] * 0.2 + 0.03];

export { MOOD_ID };
