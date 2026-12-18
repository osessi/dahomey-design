import { describe, expect, it } from "vitest";

import {
  BOT3D_ACCESSORIES,
  BOT3D_ACCESSORIES_FOR,
  BOT3D_EYES,
  BOT3D_EYES_FOR,
  BOT3D_KINDS,
  BLINK_MS,
  fitLook,
  HAPPY_MS,
  TARGETS,
  blinkLids,
  glide,
  happyAt,
  initialMotion,
  lookFor,
  lookToward,
  spring,
  syntheticVoice,
} from "./motion";

describe("glide", () => {
  it("settles on the state's target within a second, whatever the frame rate", () => {
    for (const fps of [30, 60, 144]) {
      let m = initialMotion();
      for (let i = 0; i < fps; i++) m = glide(m, TARGETS.thinking, [0.45, 0.7], 0, 1000 / fps);
      expect(m.think).toBeCloseTo(1, 3);
      expect(m.energy).toBeCloseTo(TARGETS.thinking.energy, 3);
      expect(m.look[0]).toBeCloseTo(0.45, 3);
    }
  });

  it("does not move with no time", () => {
    const m = initialMotion();
    expect(glide(m, TARGETS.speaking, [1, 1], 1, 0)).toEqual(m);
  });
});

describe("gaze", () => {
  it("looks toward the pointer, y up, capped at 1", () => {
    const [x, y] = lookToward(1000, 0);
    expect(x).toBeCloseTo(1);
    expect(y).toBeCloseTo(0);
    expect(lookToward(0, -100, 200)[1]).toBeCloseTo(0.5);
    expect(lookToward(0, 0)).toEqual([0, 0]);
  });

  it("thinking looks up and aside, the other states follow the pointer", () => {
    expect(lookFor("thinking", [-1, 0])).toEqual(TARGETS.thinking.look);
    expect(lookFor("idle", [-1, 0])).toEqual([-1, 0]);
    expect(lookFor("speaking", [0.2, 0.3])).toEqual([0.2, 0.3]);
  });
});

describe("blink and click", () => {
  it("closes then opens the lids within a blink", () => {
    expect(blinkLids(-1)).toBe(1);
    expect(blinkLids(BLINK_MS * 0.4)).toBeCloseTo(0);
    expect(blinkLids(BLINK_MS)).toBe(1);
    expect(blinkLids(BLINK_MS * 0.2)).toBeGreaterThan(0);
  });

  it("a click gives happy eyes and a hop that land back at rest", () => {
    expect(happyAt(200).happy).toBe(1);
    expect(happyAt(200).hop).toBeGreaterThan(0.1);
    expect(happyAt(HAPPY_MS)).toEqual({ happy: 0, hop: 0, squash: 0 });
  });
});

describe("voice", () => {
  it("is silent at rest and while thinking, alive while speaking or listening", () => {
    for (let t = 0; t < 5; t += 0.37) {
      expect(syntheticVoice("idle", t)).toBe(0);
      expect(syntheticVoice("thinking", t)).toBe(0);
      const s = syntheticVoice("speaking", t);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
    expect(Math.max(...Array.from({ length: 50 }, (_, i) => syntheticVoice("speaking", i * 0.1)))).toBeGreaterThan(0.5);
  });
});

describe("spring", () => {
  it("overshoots then comes back to its target", () => {
    let x = 1;
    let v = 0;
    let min = 1;
    for (let i = 0; i < 600; i++) {
      [x, v] = spring(x, v, 0, 1 / 120);
      min = Math.min(min, x);
    }
    expect(min).toBeLessThan(0);
    expect(Math.abs(x)).toBeLessThan(0.01);
  });
});

describe("fitLook", () => {
  it("keeps what a body offers and gives it its own defaults otherwise", () => {
    expect(fitLook({ kind: "android", eyes: "visor", accessory: "headphones", variant: 0.2 })).toEqual({
      kind: "android",
      eyes: "visor",
      accessory: "headphones",
      variant: 0.2,
    });
    expect(fitLook({ kind: "blob", eyes: "almond", accessory: "headphones", variant: 3 })).toEqual({ kind: "blob", eyes: "round", accessory: "none", variant: 1 });
    expect(fitLook({ kind: "kinetic", eyes: "pixel", accessory: "antenna", variant: 0 }).eyes).toBe("lens");
  });

  it("offers every body at least one eye style and an accessory, all real ones", () => {
    for (const kind of BOT3D_KINDS) {
      expect(BOT3D_EYES_FOR[kind].length).toBeGreaterThan(0);
      for (const e of BOT3D_EYES_FOR[kind]) expect(BOT3D_EYES).toContain(e);
      for (const a of BOT3D_ACCESSORIES_FOR[kind]) expect(BOT3D_ACCESSORIES).toContain(a);
    }
  });
});
