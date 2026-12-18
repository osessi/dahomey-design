import { describe, expect, it } from "vitest";
import { gradientColors, isHex, parseGradientJson, gradientToJson } from "@/components/dahomey/lumieres/gradient-core";
import { GRADIENT_PRESETS, getPreset, presetCss, presetTailwind, THEME_PALETTES, themeGradientCss } from "@/components/dahomey/lumieres/gradient-presets";

describe("gradient presets", () => {
  it("has at least 60 presets with unique kebab-case slugs and both names", () => {
    expect(GRADIENT_PRESETS.length).toBeGreaterThanOrEqual(60);
    const slugs = GRADIENT_PRESETS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of GRADIENT_PRESETS) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.name.fr.length).toBeGreaterThan(1);
      expect(p.name.en.length).toBeGreaterThan(1);
    }
    const names = GRADIENT_PRESETS.map((p) => p.name.fr);
    expect(new Set(names).size).toBe(names.length);
  });

  it("covers every kind, and a series per Dahomey theme", () => {
    for (const kind of ["linear", "radial", "conic", "mesh"]) expect(GRADIENT_PRESETS.filter((p) => p.series === "libre" && p.gradient.kind === kind).length).toBeGreaterThanOrEqual(8);
    for (const id of Object.keys(THEME_PALETTES)) {
      expect(getPreset(`theme-${id}`)?.series).toBe("dahomey");
      expect(getPreset(`theme-${id}-voile`)?.gradient.kind).toBe("linear");
    }
  });

  it("uses 2 to 8 valid hex colours and survives a JSON round trip", () => {
    for (const p of GRADIENT_PRESETS) {
      const colors = gradientColors(p.gradient);
      expect(colors.length, p.slug).toBeGreaterThanOrEqual(2);
      expect(colors.length, p.slug).toBeLessThanOrEqual(8);
      for (const c of colors) expect(isHex(c), `${p.slug} ${c}`).toBe(true);
      const back = parseGradientJson(gradientToJson(p.gradient));
      expect(back.ok, p.slug).toBe(true);
    }
  });

  it("gives CSS and Tailwind tokens by slug", () => {
    expect(presetCss("braise")).toMatch(/^linear-gradient\(200deg, #/);
    expect(presetTailwind("braise")).toMatch(/^bg-\[linear-gradient\(200deg,#/);
    expect(presetCss("nothing")).toBe("transparent");
    expect(themeGradientCss("linear")).toContain("var(--primary)");
    expect(themeGradientCss("mesh")).toContain("var(--background)");
  });
});
