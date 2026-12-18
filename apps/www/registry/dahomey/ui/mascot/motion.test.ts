import { describe, expect, it } from "vitest";
import { GRUMPY_MS, MOOD_POSE, MascotMotion, POKES_TO_GRUMPY, accentOf, darkOf, rotationMatrix } from "./motion";
import { MASCOT_MOODS, MOOD_ID } from "./types";
import { parseRgb } from "./stage";

const run = (m: MascotMotion, seconds: number, now = 0) => {
  for (let t = 0; t < seconds; t += 1 / 60) m.step(1 / 60, now, () => 0.5);
};

describe("mascot motion", () => {
  it("gives every mood a shader id, keeping the starter's ids 0–5", () => {
    expect(new Set(MASCOT_MOODS.map((m) => MOOD_ID[m])).size).toBe(MASCOT_MOODS.length);
    expect([MOOD_ID.idle, MOOD_ID.thinking, MOOD_ID.love, MOOD_ID.excited, MOOD_ID.grumpy, MOOD_ID.happy]).toEqual([0, 1, 2, 3, 4, 5]);
    for (const mood of MASCOT_MOODS) expect(MOOD_POSE[mood]).toBeDefined();
  });

  it("follows the pointer with its eyes, and comes back to the front at rest", () => {
    const m = new MascotMotion();
    m.pointer(0, 0, 0.8, -0.4, true, true);
    run(m, 1);
    expect(m.lookX.x).toBeCloseTo(0.8, 1);
    expect(m.lookY.x).toBeCloseTo(-0.4, 1);
    m.rest();
    run(m, 1);
    expect(Math.abs(m.lookX.x)).toBeLessThan(0.02);
  });

  it("does not follow the pointer while asleep", () => {
    const m = new MascotMotion();
    m.setMood("sleepy");
    m.pointer(0, 0, 1, 1, true, true);
    run(m, 1);
    expect(Math.abs(m.lookX.x)).toBeLessThan(0.02);
  });

  it("squishes and hops on a poke, and turns grumpy after four quick pokes", () => {
    const m = new MascotMotion();
    m.press(0, 0, 0);
    m.release();
    run(m, 0.05);
    expect(m.jumpY.x).toBeGreaterThan(0);
    for (let i = 1; i < POKES_TO_GRUMPY; i++) {
      m.press(0, 0, i * 100);
      m.release();
    }
    expect(m.activeMood(500)).toBe("grumpy");
    expect(m.activeMood(300 + GRUMPY_MS + 1)).toBe("idle");
  });

  it("stretches while dragged and springs back when let go", () => {
    const m = new MascotMotion();
    m.press(0, 0, 0);
    m.drag(0.5, 0.2);
    run(m, 0.6);
    expect(m.stretchX.x).toBeGreaterThan(0.2);
    m.release();
    run(m, 1.5);
    expect(Math.abs(m.stretchX.x)).toBeLessThan(0.02);
  });

  it("gets happy when stroked", () => {
    const m = new MascotMotion();
    for (let i = 0; i < 40; i++) m.pointer(-0.5 + (i % 10) * 0.1, 0, 0, 0, true, true);
    expect(m.petHappy).toBeGreaterThan(0.35);
  });

  it("raises its arm when waving, and settles to a still frame for reduced motion", () => {
    const m = new MascotMotion();
    m.setMood("waving");
    run(m, 1.5);
    expect(m.wave.x).toBeGreaterThan(0.9);
    m.setMood("sad");
    m.settle(0);
    expect(m.moodMix).toBe(1);
    expect(m.wave.x).toBe(0);
    expect(m.lookY.x).toBeLessThan(0);
    expect(m.breath(true)).toBe(0);
  });

  it("builds an orthonormal head rotation", () => {
    const r = rotationMatrix(0.2, 0.5, -0.3);
    const col = (i: number) => [r[i * 3]!, r[i * 3 + 1]!, r[i * 3 + 2]!];
    const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);
    for (let i = 0; i < 3; i++) expect(dot(col(i), col(i))).toBeCloseTo(1, 5);
    expect(dot(col(0), col(1))).toBeCloseTo(0, 5);
  });

  it("derives a light accent and a deep pattern colour, and reads CSS colours", () => {
    const c = parseRgb("#d9843a")!;
    expect(c[0]).toBeCloseTo(0xd9 / 255, 5);
    expect(parseRgb("rgb(255, 0, 128)")).toEqual([1, 0, 128 / 255]);
    expect(parseRgb("nope")).toBeNull();
    expect(accentOf(c).every((v, i) => v >= c[i]!)).toBe(true);
    expect(darkOf(c).every((v, i) => v < c[i]! && v > 0)).toBe(true);
  });
});
