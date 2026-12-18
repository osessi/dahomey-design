import { describe, expect, it } from "vitest";
import { gradientColors, hexToOklch, isHex, parseGradientJson, gradientToJson } from "@/components/dahomey/lumieres/gradient-core";
import { GRADIENT_PRESETS, MOODS, getPreset, presetCss, presetTailwind, THEME_PALETTES, themeGradientCss } from "@/components/dahomey/lumieres/gradient-presets";

describe("gradient presets", () => {
  it("has a curated set with unique kebab-case slugs and both names", () => {
    expect(GRADIENT_PRESETS.length).toBeGreaterThanOrEqual(50);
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

  it("covers every kind, every mood in light and dark, and each Dahomey theme by night and by day", () => {
    for (const kind of ["linear", "radial", "conic", "mesh"]) expect(GRADIENT_PRESETS.some((p) => p.gradient.kind === kind), kind).toBe(true);
    for (const mood of MOODS) {
      const list = GRADIENT_PRESETS.filter((p) => p.mood === mood.id);
      expect(list.length, mood.id).toBeGreaterThanOrEqual(6);
      if (mood.id !== "papier") expect(new Set(list.map((p) => p.tone)).size, mood.id).toBe(2);
    }
    for (const id of Object.keys(THEME_PALETTES)) {
      expect(getPreset(`theme-${id}`)?.tone).toBe("dark");
      expect(getPreset(`theme-${id}-jour`)?.tone).toBe("light");
    }
  });

  it("stays calm: moderate chroma everywhere, never neon", () => {
    for (const p of GRADIENT_PRESETS) for (const c of gradientColors(p.gradient)) expect(hexToOklch(c)![1], `${p.slug} ${c}`).toBeLessThan(0.15);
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
    expect(presetCss("braise-lente")).toMatch(/^linear-gradient\(in oklab 200deg, #/);
    expect(presetTailwind("braise-lente")).toMatch(/^bg-\[linear-gradient\(in_oklab_200deg,#/);
    expect(presetCss("nothing")).toBe("transparent");
    expect(themeGradientCss("linear")).toContain("var(--primary)");
    expect(themeGradientCss("mesh")).toContain("var(--background)");
  });
});
