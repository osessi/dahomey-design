import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio, onColor } from "./contrast";
import { PRESET_IDS, PRESETS } from "./presets";

const css = readFileSync(join(__dirname, "../../styles/tokens.css"), "utf8");

/** Returns the declarations of the first rule whose selector list is exactly `selector`. */
function block(selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`No rule for ${selector}`);
  return Object.fromEntries(
    match[1]
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const i = d.indexOf(":");
        return [d.slice(0, i).trim(), d.slice(i + 1).trim()];
      }),
  );
}

describe("tokens.css", () => {
  it("defines the dark base colours", () => {
    const dark = block(':root,\n[data-theme="dark"]');
    expect(dark["--background"]).toBe("#0d0e0b");
    expect(dark["--surface-1"]).toBe("#151610");
    expect(dark["--surface-2"]).toBe("#1d1f18");
    expect(dark["--surface-3"]).toBe("#25271f");
    expect(dark["--foreground"]).toBe("#f5f6f0");
    expect(dark["--muted-foreground"]).toBe("#9da095");
  });

  it("defines the light base colours", () => {
    const light = block('[data-theme="light"]');
    expect(light["--background"]).toBe("#f8f8f5");
    expect(light["--surface-1"]).toBe("#ffffff");
    expect(light["--surface-2"]).toBe("#efeee8");
    expect(light["--surface-3"]).toBe("#e6e4dc");
    expect(light["--foreground"]).toBe("#171714");
    expect(light["--muted-foreground"]).toBe("#5f6058");
  });

  it("defines --faint once, readable at 4.5:1 on the background, the surfaces and the docs panel", () => {
    const modes = [
      [block(':root,\n[data-theme="dark"]'), "#111209"],
      [block('[data-theme="light"]'), "#f3f2ed"],
    ] as const;
    for (const [rule, panel] of modes) {
      for (const bg of [rule["--background"], rule["--surface-1"], rule["--surface-2"], rule["--surface-3"], panel]) {
        expect(contrastRatio(rule["--faint"], bg), `${rule["--faint"]} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    for (const file of ["app/[locale]/docs/docs.css", "components/site/item-page.css", "components/home/home.css"]) {
      expect(readFileSync(join(__dirname, "../..", file), "utf8"), file).not.toMatch(/--faint\s*:/);
    }
  });

  it("exposes every shadcn token name", () => {
    const dark = block(':root,\n[data-theme="dark"]');
    for (const name of [
      "--background", "--foreground", "--card", "--card-foreground", "--popover",
      "--popover-foreground", "--secondary", "--secondary-foreground", "--muted",
      "--muted-foreground", "--accent", "--accent-foreground", "--destructive",
      "--border", "--input", "--ring",
    ]) {
      expect(dark[name], name).toBeDefined();
    }
    expect(css).toMatch(/--radius:\s*8px/);
  });

  it.each(PRESET_IDS)("matches PRESETS for %s in both modes", (id) => {
    const cases = [
      [`[data-preset="${id}"]`, PRESETS[id].dark],
      [`[data-theme="light"][data-preset="${id}"]`, PRESETS[id].light],
    ] as const;
    for (const [selector, palette] of cases) {
      const rule = block(selector);
      expect(rule["--primary"], selector).toBe(palette.primary);
      expect(rule["--primary-foreground"], selector).toBe(onColor(palette.primary));
      expect(rule["--brand-2"], selector).toBe(palette.brand2);
      expect(rule["--brand-3"], selector).toBe(palette.brand3);
    }
  });
});
