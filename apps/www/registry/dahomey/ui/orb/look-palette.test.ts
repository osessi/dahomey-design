import { describe, expect, it } from "vitest";

import {
  DEFAULT_INKS,
  DRIFT_CYCLE,
  DRIFT_LEG_MS,
  PALETTES,
  PALETTE_NAMES,
  REST_FPS,
  frameCap,
  isBreathing,
  driftInks,
  parseHex,
  resolvePalette,
  toLinear,
  type Rgb,
} from "./look";

const lin = (h: string): Rgb => {
  const n = parseInt(h.slice(1), 16);
  return [toLinear((n >> 16) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
};
const close = (a: readonly Rgb[], b: readonly Rgb[]) =>
  a.forEach((c, i) => c.forEach((v, j) => expect(v).toBeCloseTo(b[i]![j]!, 5)));

describe("palettes", () => {
  it("names the six palettes, none of them gold", () => {
    expect([...PALETTE_NAMES]).toEqual(["indigo", "violet", "blue", "laterite", "kente", "ouidah"]);
    // Ifa's indigo used brass #c39a2e as its second ink: never here.
    for (const name of PALETTE_NAMES) {
      for (const h of PALETTES[name]) {
        expect(h).toMatch(/^#[0-9a-f]{6}$/);
        expect(h).not.toBe("#c39a2e");
      }
    }
    expect(PALETTES.indigo[0]).toBe("#5b5bd6");
  });

  it("parses #rgb and #rrggbb, rejects anything else", () => {
    close([parseHex("#5b5bd6")!], [lin("#5b5bd6")]);
    close([parseHex("#fff")!], [[1, 1, 1]]);
    close([parseHex(" #ABCDEF ")!], [lin("#abcdef")]);
    for (const bad of ["", "5b5bd6", "#12", "#12345g", "red", "#1234567"]) expect(parseHex(bad)).toBeNull();
  });

  it("resolves a named palette to its two inks", () => {
    for (const name of PALETTE_NAMES) {
      close(resolvePalette(name, DEFAULT_INKS), [lin(PALETTES[name][0]), lin(PALETTES[name][1])]);
    }
  });

  it("'theme' and no palette use the theme inks", () => {
    const theme: readonly [Rgb, Rgb] = [
      [0.1, 0.2, 0.3],
      [0.4, 0.5, 0.6],
    ];
    expect(resolvePalette("theme", theme)).toBe(theme);
    expect(resolvePalette(undefined, theme)).toBe(theme);
  });

  it("a tuple of two hex colours becomes the inks", () => {
    close(resolvePalette(["#ff0000", "#00ff00"], DEFAULT_INKS), [
      [1, 0, 0],
      [0, 1, 0],
    ]);
  });

  it("an invalid colour or name falls back to indigo", () => {
    const indigo = resolvePalette("indigo", DEFAULT_INKS);
    close(resolvePalette(["#ff0000", "nope"], DEFAULT_INKS), indigo);
    close(resolvePalette(["oops", "#00ff00"], DEFAULT_INKS), indigo);
    close(resolvePalette("gold" as never, DEFAULT_INKS), indigo);
  });
});

describe("drift", () => {
  it("cycles indigo → violet → blue and back", () => {
    expect([...DRIFT_CYCLE]).toEqual(["indigo", "violet", "blue"]);
    expect(DRIFT_LEG_MS * DRIFT_CYCLE.length).toBeGreaterThanOrEqual(20_000);
    expect(DRIFT_LEG_MS * DRIFT_CYCLE.length).toBeLessThanOrEqual(40_000);
  });

  it("is deterministic: each leg starts exactly on its palette", () => {
    DRIFT_CYCLE.forEach((name, i) => {
      close(driftInks(i * DRIFT_LEG_MS), resolvePalette(name, DEFAULT_INKS));
    });
    // A full cycle comes back to the start.
    close(driftInks(DRIFT_CYCLE.length * DRIFT_LEG_MS), resolvePalette("indigo", DEFAULT_INKS));
    close(driftInks(12_345), driftInks(12_345));
  });

  it("eases: halfway through a leg is the midpoint, a quarter is under a quarter of the way", () => {
    const a = resolvePalette("indigo", DEFAULT_INKS);
    const b = resolvePalette("violet", DEFAULT_INKS);
    const mid = driftInks(DRIFT_LEG_MS / 2);
    close(mid, a.map((c, i) => c.map((v, j) => (v + b[i]![j]!) / 2) as unknown as Rgb));
    const q = driftInks(DRIFT_LEG_MS / 4);
    // Channel with the largest change: the eased progress is below the linear 0.25.
    let best = 0;
    let k = 0;
    a[0].forEach((v, j) => {
      if (Math.abs(b[0][j]! - v) > best) [best, k] = [Math.abs(b[0][j]! - v), j];
    });
    const progress = (q[0][k]! - a[0][k]!) / (b[0][k]! - a[0][k]!);
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(0.25);
  });

  it("negative time wraps instead of breaking", () => {
    close(driftInks(-DRIFT_LEG_MS), resolvePalette("blue", DEFAULT_INKS));
  });

  it("is frozen on its first palette under reduced motion", () => {
    const start = resolvePalette("indigo", DEFAULT_INKS);
    close(driftInks(0, true), start);
    close(driftInks(DRIFT_LEG_MS * 1.5, true), start);
  });
});

describe("rest mode", () => {
  it("breathe keeps the 20 fps rest; still renders nothing continuous at rest", () => {
    expect(frameCap("sleeping", false, "breathe")).toBe(REST_FPS);
    expect(frameCap("sleeping", false, "still")).toBe(0);
    // The active states animate either way.
    expect(frameCap("listening", false, "still")).toBe(60);
    expect(frameCap("sleeping", true, "breathe")).toBe(0);
  });

  it("drift keeps a slow frame rate even when still, never under reduced motion", () => {
    expect(frameCap("sleeping", false, "still", true)).toBe(REST_FPS);
    expect(frameCap("sleeping", true, "still", true)).toBe(0);
    expect(frameCap("thinking", false, "still", true)).toBe(60);
  });

  it("only the breathing resting orb breathes", () => {
    expect(isBreathing("sleeping", "breathe", false)).toBe(true);
    expect(isBreathing("sleeping", "still", false)).toBe(false);
    expect(isBreathing("sleeping", "breathe", true)).toBe(false);
    expect(isBreathing("listening", "breathe", false)).toBe(false);
  });
});
