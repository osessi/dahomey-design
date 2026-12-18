// Ported from github.com/osessi/ifa apps/desktop/src/orb (Apache-2.0, © Sêssi).
import { describe, expect, it } from "vitest";
import {
  BEAD,
  DEFAULT_INKS,
  LOOKS,
  ORB_MOTION_MS,
  ORB_STATES,
  REST_FPS,
  frameCap,
  initialUniforms,
  inksFromCss,
  isAnimated,
  isSettled,
  lookAt,
  lookToward,
  nextBlinkMs,
  parseCssRgb,
  settledUniforms,
  stepToward,
  toLinear,
  voiceTarget,
} from "./look";

/** Deterministic rng (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("look", () => {
  it("has exactly the seven public states", () => {
    expect([...ORB_STATES]).toEqual([
      "sleeping",
      "listening",
      "thinking",
      "consulting",
      "acting",
      "confirming",
      "speaking",
    ]);
    expect(Object.keys(LOOKS).sort()).toEqual([...ORB_STATES].sort());
  });

  it("every state has a valid look", () => {
    for (const s of ORB_STATES) {
      const look = LOOKS[s];
      for (const c of look.tone) expect(c).toBeGreaterThanOrEqual(0);
      expect(look.open).toBeGreaterThanOrEqual(0);
      expect(look.open).toBeLessThanOrEqual(1);
    }
  });

  it("iris colour per state: rest neutral, listen blue, speak violet, think teal, act red", () => {
    expect(LOOKS.sleeping.iris).toBe(0);
    expect(LOOKS.sleeping.toneAmt).toBe(0);
    const [lr, , lb] = LOOKS.listening.tone;
    expect(lb).toBeGreaterThan(lr);
    const [sr, sg, sb] = LOOKS.speaking.tone;
    expect(sb).toBeGreaterThan(sg);
    expect(sr).toBeGreaterThan(sg);
    // Thinking is a cool teal: green and blue over red (no amber).
    const [tr, tg, tb] = LOOKS.thinking.tone;
    expect(tg).toBeGreaterThan(tr * 3);
    expect(tb).toBeGreaterThan(tr * 3);
    const [ar, ag] = LOOKS.acting.tone;
    expect(ar).toBeGreaterThan(ag * 4);
    for (const s of ["listening", "speaking", "thinking", "acting"] as const)
      expect(LOOKS[s].iris).toBe(1);
    // Du marks turn only while thinking, consulting or acting.
    for (const s of ORB_STATES)
      expect(LOOKS[s].marks > 0).toBe(
        s === "thinking" || s === "consulting" || s === "acting",
      );
    // Beads only while consulting, sparks only while acting.
    for (const s of ORB_STATES) expect(LOOKS[s].beads).toBe(s === "consulting" ? 1 : 0);
    for (const s of ORB_STATES) expect(LOOKS[s].sparks).toBe(s === "acting" ? 1 : 0);
  });

  it("calm contour at rest, living contour in the active states", () => {
    expect(LOOKS.sleeping.wob).toBe(0);
    for (const s of ["listening", "speaking", "thinking", "consulting", "acting"] as const)
      expect(LOOKS[s].wob).toBe(1);
  });

  it("reduced motion never animates; rest only breathes", () => {
    for (const s of ORB_STATES) expect(isAnimated(s, true)).toBe(false);
    expect(isAnimated("sleeping", false)).toBe(false);
    for (const s of ORB_STATES) if (s !== "sleeping") expect(isAnimated(s, false)).toBe(true);
    expect(frameCap("sleeping", false)).toBe(REST_FPS);
    expect(frameCap("listening", false)).toBe(60);
    for (const s of ORB_STATES) expect(frameCap(s, true)).toBe(0);
  });

  it("stepToward converges within the orb duration and is frame-rate independent", () => {
    let u = initialUniforms();
    const frame = 1000 / 60;
    for (let t = 0; t < ORB_MOTION_MS; t += frame) u = stepToward(u, LOOKS.acting, [0, 0], frame);
    expect(isSettled(u, LOOKS.acting, [0, 0])).toBe(true);
    let a = initialUniforms();
    let b = initialUniforms();
    for (let i = 0; i < 6; i++) a = stepToward(a, LOOKS.listening, [0.5, 0.2], 50);
    for (let i = 0; i < 2; i++) b = stepToward(b, LOOKS.listening, [0.5, 0.2], 150);
    expect(a.energy).toBeCloseTo(b.energy, 5);
    expect(a.look[0]).toBeCloseTo(b.look[0], 5);
  });

  it("blink delay stays between 3.5 and 9 s", () => {
    const rng = seeded(42);
    for (let i = 0; i < 1000; i++) {
      const d = nextBlinkMs(rng);
      expect(d).toBeGreaterThanOrEqual(3500);
      expect(d).toBeLessThanOrEqual(9000);
    }
  });
});

describe("gaze", () => {
  it("looks toward the pointer, y up, unit-clamped", () => {
    const [x, y] = lookToward(640, 0);
    expect(x).toBeCloseTo(1);
    expect(y).toBeCloseTo(0);
    expect(lookToward(0, -1000)[1]).toBeCloseTo(1);
    const [nx, ny] = lookToward(-80, 80);
    expect(nx).toBeLessThan(0);
    expect(ny).toBeLessThan(0);
    expect(Math.hypot(nx, ny)).toBeLessThan(1);
    expect(lookToward(0, 0)).toEqual([0, 0]);
  });

  it("states override the pointer; confirming looks down toward its card", () => {
    const cursor: [number, number] = [0.9, 0];
    expect(lookAt("sleeping", cursor)).toEqual(cursor);
    expect(lookAt("listening", cursor)).toEqual(cursor);
    expect(lookAt("thinking", cursor)[1]).toBeGreaterThan(0.5);
    expect(lookAt("acting", cursor)).toEqual(LOOKS.acting.look);
    const [cx, cy] = lookAt("confirming", cursor);
    expect(cx).toBe(0);
    expect(cy).toBeLessThan(0);
  });
});

describe("voice", () => {
  it("a gentle made-up level in the active states, none at rest", () => {
    expect(voiceTarget("sleeping", 1)).toBe(0);
    const v = voiceTarget("speaking", 1.3);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThanOrEqual(1);
  });
});

describe("colours", () => {
  it("parses a computed CSS colour into linear RGB", () => {
    const c = parseCssRgb("rgb(255, 0, 128)");
    expect(c![0]).toBeCloseTo(1);
    expect(c![1]).toBe(0);
    expect(c![2]).toBeCloseTo(toLinear(128 / 255));
    expect(parseCssRgb("color(srgb 1 0 0)")).not.toBeNull();
    expect(parseCssRgb("nonsense")).toBeNull();
  });

  it("derives the two sphere inks from the theme colours, laterite by default", () => {
    expect(inksFromCss("", "")).toEqual(DEFAULT_INKS);
    const [a1, a2] = inksFromCss("rgb(49, 114, 224)", "rgb(54, 167, 160)");
    expect(a1[2]).toBeGreaterThan(a1[0]);
    expect(a2[1]).toBeGreaterThan(a2[0]);
    // Without a second colour the first one is lightened.
    const [, light] = inksFromCss("rgb(49, 114, 224)", "");
    expect(light[0]).toBeGreaterThan(a1[0]);
  });
});

/** Hue in degrees of a linear RGB colour (via sRGB), and its saturation. */
function hueSat(c: readonly number[]): [number, number] {
  const [r, g, b] = c.map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return [0, 0];
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return [(h + 360) % 360, d / max];
}

describe("no gold", () => {
  const isGold = (c: readonly number[]) => {
    const [h, sat] = hueSat(c);
    return sat > 0.25 && h >= 30 && h <= 70;
  };

  it("no state tone is gold, amber or yellow", () => {
    for (const s of ORB_STATES) expect(isGold(LOOKS[s].tone), s).toBe(false);
  });

  it("the agumaga beads are a cool silver", () => {
    const [h, sat] = hueSat(BEAD);
    expect(sat).toBeLessThan(0.15);
    expect(h).toBeGreaterThan(180);
    expect(h).toBeLessThan(260);
    expect(isGold(BEAD)).toBe(false);
  });

  it("every active state keeps its own tone", () => {
    const active = ["listening", "speaking", "thinking", "acting", "confirming"] as const;
    for (const a of active)
      for (const b of active)
        if (a < b) expect(Math.abs(hueSat(LOOKS[a].tone)[0] - hueSat(LOOKS[b].tone)[0]), `${a}/${b}`).toBeGreaterThan(25);
  });
});

describe("settledUniforms", () => {
  it("is where a glide to the state ends, with the eyes on the state's own look", () => {
    for (const state of ORB_STATES) {
      const u = settledUniforms(state);
      expect(isSettled(u, LOOKS[state], lookAt(state, [0, 0]))).toBe(true);
    }
    expect(settledUniforms("thinking").look).toEqual([0.3, 0.8]);
    expect(settledUniforms("sleeping")).toEqual(initialUniforms());
  });
});
