import { describe, expect, it } from "vitest";

import {
  approach,
  coast,
  drag,
  hasWebGL2,
  initialSpin,
  isPreset,
  MAX_TILT,
  pulseAt,
  readPart,
  renderMode,
  restingYaw,
  settled,
  tiltToward,
} from "./motion";

describe("renderMode", () => {
  it("is live with WebGL, still under reduced motion, the picture without WebGL or after a failure", () => {
    expect(renderMode({ webgl: true, reduced: false, failed: false })).toBe("live");
    expect(renderMode({ webgl: true, reduced: true, failed: false })).toBe("still");
    expect(renderMode({ webgl: false, reduced: false, failed: false })).toBe("fallback");
    expect(renderMode({ webgl: false, reduced: true, failed: false })).toBe("fallback");
    expect(renderMode({ webgl: true, reduced: false, failed: true })).toBe("fallback");
  });
});

describe("hasWebGL2", () => {
  const doc = (context: unknown, throws = false) =>
    ({
      createElement: () => ({
        getContext: () => {
          if (throws) throw new Error("blocked");
          return context;
        },
      }),
    }) as unknown as Document;

  it("answers from a throwaway context and releases it", () => {
    let lost = false;
    const gl = { getExtension: () => ({ loseContext: () => (lost = true) }) };
    expect(hasWebGL2(doc(gl))).toBe(true);
    expect(lost).toBe(true);
  });

  it("is false without a context, when the canvas throws, or without a document", () => {
    expect(hasWebGL2(doc(null))).toBe(false);
    expect(hasWebGL2(doc(null, true))).toBe(false);
    expect(hasWebGL2(undefined)).toBe(false);
  });
});

describe("readPart", () => {
  it("reads a hover gesture, normalising rotation axes and keeping scale weights", () => {
    expect(readPart({ d3_hover: "rotate", d3_axis: [2, 0, 0], d3_amount: -0.6 })).toEqual({ hover: { kind: "rotate", axis: [1, 0, 0], amount: -0.6 } });
    expect(readPart({ d3_hover: "scale", d3_axis: [0, 1, 0], d3_amount: -0.62 })?.hover?.axis).toEqual([0, 1, 0]);
  });

  it("reads idle motion and the gaze", () => {
    const part = readPart({ d3_idle: "spin", d3_speed: 0.22, d3_idle_axis: [0, 1, 0], d3_idle_amount: 0, d3_look: 0.05 });
    expect(part?.idle).toEqual({ kind: "spin", speed: 0.22, axis: [0, 1, 0], amount: 0 });
    expect(part?.look).toBe(0.05);
  });

  it("ignores nodes without extras, unknown kinds and broken values", () => {
    expect(readPart(undefined)).toBeNull();
    expect(readPart({})).toBeNull();
    expect(readPart({ name: "lid" })).toBeNull();
    expect(readPart({ d3_hover: "explode", d3_amount: 1 })).toBeNull();
    const part = readPart({ d3_hover: "translate", d3_axis: "up", d3_amount: Number.NaN });
    expect(part?.hover).toEqual({ kind: "translate", axis: [0, 1, 0], amount: 0 });
    expect(readPart({ d3_hover: "rotate", d3_amount: 1e9 })?.hover?.amount).toBe(10);
  });
});

describe("restingYaw", () => {
  it("reads the root's resting turn, 0 when absent or invalid", () => {
    expect(restingYaw({ d3_yaw: -0.5 })).toBe(-0.5);
    expect(restingYaw({})).toBe(0);
    expect(restingYaw(null)).toBe(0);
    expect(restingYaw({ d3_yaw: "x" })).toBe(0);
  });
});

describe("motion", () => {
  it("approaches a target at the same pace whatever the frame rate", () => {
    let a = 0;
    for (let i = 0; i < 6; i++) a = approach(a, 1, 1000 / 60, 160);
    const b = approach(0, 1, 100, 160);
    expect(a).toBeCloseTo(b, 6);
    expect(approach(0.3, 1, 0)).toBe(0.3);
  });

  it("rings a struck part, then falls silent", () => {
    expect(pulseAt(0, 1)).toBe(0);
    expect(Math.abs(pulseAt(60, 1))).toBeGreaterThan(0.3);
    expect(pulseAt(-5, 1)).toBe(0);
    expect(pulseAt(2000, 1)).toBe(0);
  });

  it("turns with a drag, coasts after release and comes to rest", () => {
    let s = drag(initialSpin(), 50, 16);
    expect(s.yaw).toBeGreaterThan(0);
    expect(s.vyaw).toBeGreaterThan(0);
    const yaw = s.yaw;
    s = coast(s, 16);
    expect(s.yaw).toBeGreaterThan(yaw);
    for (let i = 0; i < 400; i++) s = coast(s, 16);
    expect(s.vyaw).toBe(0);
  });

  it("caps the throw speed", () => {
    expect(drag(initialSpin(), 5000, 1).vyaw).toBeLessThanOrEqual(14);
  });

  it("tilts toward the pointer within the limit, and back when it leaves", () => {
    let s = initialSpin();
    for (let i = 0; i < 200; i++) s = tiltToward(s, [5, -5], 16);
    expect(s.tiltY).toBeCloseTo(MAX_TILT, 3);
    expect(s.tiltX).toBeCloseTo(-MAX_TILT * 0.7, 3);
    expect(settled(s)).toBe(false);
    for (let i = 0; i < 300; i++) s = tiltToward(s, null, 16);
    expect(settled(s)).toBe(true);
  });

  it("knows its presets", () => {
    expect(isPreset("glass")).toBe(true);
    expect(isPreset("gold")).toBe(false);
  });
});
