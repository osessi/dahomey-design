import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/site/install";
import { contrastRatio } from "./contrast";
import { primaryContrast, SURFACES, themeCss, themeInstallCommand, themePrompt, themeUrl, themeVars } from "./export";
import { PRESET_IDS, PRESETS } from "./presets";

describe("theme export", () => {
  it("names the variables like shadcn/ui, plus the two brand colours", () => {
    expect(themeVars({ primary: "#c4521a", brand2: "#6f60e6", brand3: "#3d9a8b" })).toEqual({
      primary: "#c4521a",
      "primary-foreground": "#ffffff",
      ring: "#c4521a",
      "brand-2": "#6f60e6",
      "brand-3": "#3d9a8b",
    });
  });

  it("writes light values in :root and dark values in .dark", () => {
    const css = themeCss({ preset: "encre" });
    const [light, dark] = css.split(".dark");
    expect(light).toContain(":root {");
    expect(light).toContain(`--primary: ${PRESETS.encre.light.primary};`);
    expect(light).toContain("--primary-foreground: #ffffff;");
    expect(dark).toContain(`--primary: ${PRESETS.encre.dark.primary};`);
    expect(dark).toContain("--primary-foreground: #0d0e0b;");
    expect(dark).toContain("--brand-3: #6f60e6;");
  });

  it("points a preset at /r/theme?preset= and a palette at its encoded colours", () => {
    expect(themeUrl({ preset: "kente" })).toBe(`${SITE_URL}/r/theme?preset=kente`);
    expect(themeUrl({ palette: { primary: "#C4521A", brand2: "#6f60e6", brand3: "#3d9a8b" } })).toBe(
      `${SITE_URL}/r/theme?primary=%23c4521a&brand2=%236f60e6&brand3=%233d9a8b`,
    );
    expect(themeInstallCommand({ preset: "kente" }, "npm")).toBe(`npx shadcn@latest add "${SITE_URL}/r/theme?preset=kente"`);
  });

  it("builds a prompt with the command and the CSS", () => {
    const prompt = themePrompt({ preset: "sahel" });
    expect(prompt).toContain("thème Sahel");
    expect(prompt).toContain(themeInstallCommand({ preset: "sahel" }));
    expect(prompt).toContain(themeCss({ preset: "sahel" }).trim());
  });

  it("computes the contrast instead of trusting a constant", () => {
    for (const id of PRESET_IDS) {
      for (const mode of ["light", "dark"] as const) {
        const { ratio, level } = primaryContrast(PRESETS[id][mode].primary);
        expect(ratio).toBeGreaterThanOrEqual(4.5);
        expect(["AA", "AAA"]).toContain(level);
      }
    }
    expect(primaryContrast("#ffff00").level).toBe("AAA");
    // Mid grey: below AA for any text colour.
    const grey = primaryContrast("#777777");
    expect(grey.ratio).toBeCloseTo(Math.max(contrastRatio("#777777", "#ffffff"), contrastRatio("#777777", "#0d0e0b")));
    expect(grey.level).toBe("AA grand texte");
    expect(grey.shown).toMatch(/^\d,\d:1$/);
  });

  it("rounds the shown ratio down", () => {
    const { ratio, shown } = primaryContrast("#c4521a");
    expect(Number(shown.replace(",", ".").replace(":1", ""))).toBeLessThanOrEqual(ratio);
  });

  it("ships the surfaces of tokens.css and the Tailwind mapping in the CSS", () => {
    const tokens = readFileSync(join(__dirname, "../../styles/tokens.css"), "utf8");
    const darkBlock = tokens.slice(tokens.indexOf(':root,\n[data-theme="dark"]'), tokens.indexOf('[data-theme="light"]'));
    const lightBlock = tokens.slice(tokens.indexOf('[data-theme="light"] {'));
    for (const [name, value] of Object.entries(SURFACES.dark)) expect(darkBlock).toContain(`--${name}: ${value};`);
    for (const [name, value] of Object.entries(SURFACES.light)) expect(lightBlock).toContain(`--${name}: ${value};`);
    const css = themeCss({ preset: "kente" });
    expect(css).toContain("--surface-2: #efeee8;");
    expect(css).toContain("--surface-2: #1d1f18;");
    expect(css).toContain("@theme inline {");
    expect(css).toContain("--color-brand-2: var(--brand-2);");
  });
});
