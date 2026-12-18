import { describe, expect, it } from "vitest";
import registry from "../../registry-typography.json";
import { FONTS, PRESETS, fontSetup, matchingPreset, presetCss, typographyInstall, usedFonts } from "./presets";

describe("typography presets", () => {
  it("offers every font as a registry item", () => {
    const names = new Set(registry.items.map((i) => i.name));
    for (const font of FONTS) expect(names.has(`font-${font.id}`)).toBe(true);
    expect(names.has("typographie")).toBe(true);
  });

  it("writes the preset as CSS variables, with the line length", () => {
    const css = presetCss(PRESETS[1].settings);
    expect(css).toContain("--typography-font-body: var(--font-newsreader);");
    expect(css).toContain("--typography-size: 19px;");
    expect(css).toContain("max-width: 65ch;");
    expect(presetCss({ ...PRESETS[2].settings })).not.toContain("max-width");
  });

  it("installs the stylesheet and each font once", () => {
    expect(typographyInstall("pnpm", PRESETS[0].settings)).toBe("pnpm dlx shadcn@latest add @dahomey/typographie @dahomey/font-geist @dahomey/font-geist-mono");
    expect(usedFonts({ ...PRESETS[0].settings, heading: "lora" }).map((f) => f.id)).toEqual(["lora", "geist", "geist-mono"]);
  });

  it("loads the fonts with next/font", () => {
    const code = fontSetup(PRESETS[1].settings);
    expect(code).toContain('import { JetBrains_Mono, Newsreader } from "next/font/google";');
    expect(code).toContain("${newsreader.variable} ${jetbrainsMono.variable}");
  });

  it("recognises a preset, and custom settings", () => {
    expect(matchingPreset(PRESETS[3].settings)).toBe("discussion");
    expect(matchingPreset({ ...PRESETS[0].settings, size: 18 })).toBeNull();
  });
});
