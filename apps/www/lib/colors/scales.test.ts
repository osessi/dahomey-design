import { describe, expect, it } from "vitest";
import registry from "../../registry-colors.json";
import { SCALES, contrast, oklchToHex, pairs, scaleCss, scaleInstall, solidText } from "./scales";

describe("colour scales", () => {
  it("has 16 scales of twelve steps in both modes, no gold", () => {
    expect(SCALES).toHaveLength(16);
    for (const s of SCALES) {
      expect(s.light).toHaveLength(12);
      expect(s.dark).toHaveLength(12);
    }
    expect(SCALES.map((s) => s.slug)).not.toContain("gold");
    expect(registry.items.map((i) => i.name)).toEqual(SCALES.map((s) => `echelle-${s.slug}`));
  });

  it("converts OKLCH to sRGB", () => {
    expect(oklchToHex("oklch(1 0 0)")).toBe("#ffffff");
    expect(oklchToHex("oklch(0 0 0)")).toBe("#000000");
    expect(oklchToHex("oklch(0.628 0.2577 29.23)")).toBe("#ff0000");
  });

  it("reads text 11 on step 2 and 12 on step 1 at AA or better", () => {
    for (const s of SCALES)
      for (const mode of ["light", "dark"] as const) {
        const [, text, strong] = pairs(s, mode);
        expect(text.ratio, `${s.slug} ${mode}`).toBeGreaterThanOrEqual(4.5);
        expect(strong.ratio, `${s.slug} ${mode}`).toBeGreaterThanOrEqual(7);
      }
  });

  it("puts dark text on yellow's solid", () => {
    const yellow = SCALES.find((s) => s.slug === "yellow")!;
    expect(solidText(yellow, "light")).toBe(12);
    expect(contrast(yellow.light[11], yellow.light[8])).toBeGreaterThan(3);
  });

  it("writes both modes and the Tailwind colours, installs by name", () => {
    const blue = SCALES.find((s) => s.slug === "blue")!;
    const css = scaleCss(blue);
    expect(css).toContain("--blue-9: oklch(0.549 0.180 258);");
    expect(css).toContain(".dark {");
    expect(css).toContain("--color-blue-12: var(--blue-12);");
    expect(scaleInstall("npm", blue)).toBe("npx shadcn@latest add @dahomey/echelle-blue");
  });
});
