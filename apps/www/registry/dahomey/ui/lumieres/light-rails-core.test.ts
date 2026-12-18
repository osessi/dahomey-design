import { describe, expect, it } from "vitest";
import {
  LIGHT_RAILS_DEFAULTS,
  LIGHT_RAILS_RANGES,
  LIGHT_RAILS_SHAPES,
  contrastRatio,
  cssFallback,
  motionTime,
  normalizeHex,
  normalizeSettings,
  parseHex,
  settingsFromJSON,
  settingsToJSON,
  settingsToJsx,
} from "./light-rails-core";
import { LIGHT_RAILS_PRESETS, getLightRailsPreset } from "./light-rails-presets";

describe("light rails settings", () => {
  it("parses short and long hex colours, with or without #", () => {
    expect(parseHex("#fff")).toEqual([1, 1, 1]);
    expect(parseHex("000000")).toEqual([0, 0, 0]);
    expect(normalizeHex("#ABC")).toBe("#aabbcc");
    expect(parseHex("red")).toBeNull();
    expect(parseHex("#12345")).toBeNull();
  });

  it("clamps numbers to their range and rounds them to their step", () => {
    const s = normalizeSettings({ rails: 1000, thickness: 0.01, angle: -720, glow: 0.123456, seed: 3.6, x: 4 });
    expect(s.rails).toBe(LIGHT_RAILS_RANGES.rails[1]);
    expect(s.thickness).toBe(LIGHT_RAILS_RANGES.thickness[0]);
    expect(s.angle).toBe(-180);
    expect(s.glow).toBe(0.12);
    expect(s.seed).toBe(4);
    expect(s.x).toBe(1);
  });

  it("refuses unknown shapes, motions and colours, and keeps 2 to 6 stops", () => {
    const s = normalizeSettings({ shape: "triangle", motion: "dance", colors: ["#f00", "nope", "#00f", "#0f0", "#fff", "#000", "#123", "#456"] });
    expect(s.shape).toBe(LIGHT_RAILS_DEFAULTS.shape);
    expect(s.motion).toBe(LIGHT_RAILS_DEFAULTS.motion);
    expect(s.colors).toEqual(["#ff0000", "#0000ff", "#00ff00", "#ffffff", "#000000", "#112233"]);
    expect(normalizeSettings({ colors: ["#f00"] }).colors).toEqual(["#ff0000", "#ff0000"]);
    expect(normalizeSettings({ colors: [] }).colors).toEqual(LIGHT_RAILS_DEFAULTS.colors);
  });

  it("reads numbers given as strings and ignores NaN", () => {
    expect(normalizeSettings({ rails: "24" }).rails).toBe(24);
    expect(normalizeSettings({ rails: "abc" }).rails).toBe(LIGHT_RAILS_DEFAULTS.rails);
  });

  it("round-trips through JSON and refuses what is not settings", () => {
    const preset = getLightRailsPreset("harmattan")!.settings;
    const back = settingsFromJSON(settingsToJSON(preset));
    expect(back).toEqual({ ok: true, settings: preset });
    expect(settingsFromJSON("{")).toEqual({ ok: false, error: "syntax" });
    expect(settingsFromJSON("[1,2]")).toEqual({ ok: false, error: "shape" });
    expect(settingsFromJSON('{"hello":1}')).toEqual({ ok: false, error: "shape" });
  });

  it("writes only the props that differ, on one line when short", () => {
    expect(settingsToJsx(LIGHT_RAILS_DEFAULTS)).toBe("<LightRails />");
    expect(settingsToJsx({ ...LIGHT_RAILS_DEFAULTS, rails: 20 })).toBe("<LightRails rails={20} />");
    const long = settingsToJsx({ ...LIGHT_RAILS_DEFAULTS, shape: "spiral", colors: ["#000000", "#ffffff"], glow: 0.9 }, { className: "h-96" });
    expect(long.split("\n")).toEqual(['<LightRails', '  className="h-96"', '  shape="spiral"', '  colors={["#000000", "#ffffff"]}', "  glow={0.9}", "/>"]);
    const preset = getLightRailsPreset("ganvie")!;
    expect(settingsToJsx({ ...preset.settings, speed: 2 }, { preset: preset.id, base: preset.settings })).toBe('<LightRails preset="ganvie" speed={2} />');
  });

  it("freezes time when motion is still and scales it by speed otherwise", () => {
    expect(motionTime({ motion: "still", speed: 2 }, 10, 3)).toBe(3);
    expect(motionTime({ motion: "trails", speed: 2 }, 10)).toBe(20);
  });

  it("has a CSS fallback for every shape, ending on the background", () => {
    for (const shape of LIGHT_RAILS_SHAPES) expect(cssFallback({ ...LIGHT_RAILS_DEFAULTS, shape })).toMatch(/, #05061a$/);
  });

  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777", "#777")).toBe(1);
  });
});

describe("light rails presets", () => {
  it("are valid settings with unique ids and names in both languages", () => {
    expect(new Set(LIGHT_RAILS_PRESETS.map((p) => p.id)).size).toBe(LIGHT_RAILS_PRESETS.length);
    for (const p of LIGHT_RAILS_PRESETS) {
      expect(normalizeSettings(p.settings)).toEqual(p.settings);
      expect(p.name.fr && p.name.en && p.mood.fr && p.mood.en).toBeTruthy();
    }
  });

  it("cover every shape and every moving motion", () => {
    const shapes = new Set(LIGHT_RAILS_PRESETS.map((p) => p.settings.shape));
    for (const s of LIGHT_RAILS_SHAPES) expect(shapes, s).toContain(s);
    const motions = new Set(LIGHT_RAILS_PRESETS.map((p) => p.settings.motion));
    for (const m of ["trails", "flow", "pulse"]) expect(motions).toContain(m);
  });
});
