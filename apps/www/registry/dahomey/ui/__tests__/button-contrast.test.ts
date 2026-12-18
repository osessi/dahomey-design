import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio, onColor } from "@/lib/theme/contrast";
import { PRESETS, PRESET_IDS } from "@/lib/theme/presets";
import { mixOklab, mixSrgb, oklabL } from "./color-math";

/*
 * Button and Badge colours are computed in CSS (color-mix, relative colour
 * syntax). These tests redo the same maths for the ten presets in both modes,
 * on the page background and on the three surfaces, with the percentages read
 * from the component sources so the two cannot drift apart. A colour mixed
 * with `transparent` is a translucent layer, composited over the surface in sRGB.
 */
const SURFACES = {
  dark: { background: "#0d0e0b", "surface-1": "#151610", "surface-2": "#1d1f18", "surface-3": "#25271f" },
  light: { background: "#f8f8f5", "surface-1": "#ffffff", "surface-2": "#efeee8", "surface-3": "#e6e4dc" },
} as const;
const FOREGROUND = { dark: "#f5f6f0", light: "#171714" } as const;
const MUTED_FOREGROUND = { dark: "#9da095", light: "#5f6058" } as const;
const DESTRUCTIVE = { dark: "#e5484d", light: "#d93036" } as const;

const source = (file: string) => readFileSync(join(__dirname, "..", file), "utf8");
const button = source("button.tsx");
const badge = source("badge.tsx");

/** Percentage of `token` in the first `color-mix(in <space>, var(--token) N%, <other>)` matching `other`. */
function share(src: string, space: string, token: string, other: string): number {
  const re = new RegExp(`color-mix\\(in_${space},var\\(--${token}\\)_(\\d+)%,${other.replace(/[()]/g, "\\$&")}\\)`);
  const match = src.match(re);
  if (!match) throw new Error(`No color-mix of --${token} with ${other} in ${space}`);
  return Number(match[1]) / 100;
}

const cases = PRESET_IDS.flatMap((id) =>
  (["dark", "light"] as const).flatMap((mode) =>
    (Object.keys(SURFACES[mode]) as (keyof (typeof SURFACES)[typeof mode])[]).map(
      (surface) => [id, mode, surface] as const,
    ),
  ),
);

describe("Button contrast, every preset, mode and surface", () => {
  const ink = share(button, "srgb", "primary", "var(--foreground)");
  const tonalFill = share(button, "srgb", "primary", "transparent");
  const destructiveInk = share(button, "srgb", "destructive", "var(--foreground)");
  const destructiveFill = share(button, "srgb", "destructive", "transparent");

  it.each(cases)("%s %s on %s: tonal and link ink reads at 4.5:1", (id, mode, surface) => {
    const { primary } = PRESETS[id][mode];
    const backdrop = SURFACES[mode][surface];
    const text = mixSrgb(primary, FOREGROUND[mode], ink);
    expect(contrastRatio(text, mixSrgb(primary, backdrop, tonalFill))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(text, backdrop)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(cases)("%s %s on %s: destructive reads at 4.5:1", (_id, mode, surface) => {
    const backdrop = SURFACES[mode][surface];
    const text = mixSrgb(DESTRUCTIVE[mode], FOREGROUND[mode], destructiveInk);
    expect(contrastRatio(text, mixSrgb(DESTRUCTIVE[mode], backdrop, destructiveFill))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(PRESET_IDS.flatMap((id) => (["dark", "light"] as const).map((mode) => [id, mode] as const)))(
    "%s %s: secondary text (white below L 0.59, black above) reads at 4.5:1",
    (id, mode) => {
      const fill = PRESETS[id][mode].brand2;
      const text = oklabL(fill) < 0.59 ? "#ffffff" : "#000000";
      expect(contrastRatio(fill, text)).toBeGreaterThanOrEqual(4.5);
    },
  );
});

describe("Badge contrast, every preset, mode and surface", () => {
  const ink = share(badge, "oklab", "primary", "var(--foreground)");
  const tonalFill = share(badge, "oklab", "primary", "transparent");
  const destructiveInk = share(badge, "oklab", "destructive", "var(--foreground)");
  const destructiveFill = share(badge, "oklab", "destructive", "transparent");

  it.each(cases)("%s %s on %s: every variant reads at 4.5:1", (id, mode, surface) => {
    const { primary } = PRESETS[id][mode];
    const backdrop = SURFACES[mode][surface];
    const fg = FOREGROUND[mode];
    const text = mixOklab(primary, fg, ink);
    const checks: [string, string, string][] = [
      ["default", onColor(primary), primary],
      ["secondary", fg, SURFACES[mode]["surface-3"]],
      ["tonal", text, mixSrgb(primary, backdrop, tonalFill)],
      ["outline", fg, backdrop],
      ["destructive", mixOklab(DESTRUCTIVE[mode], fg, destructiveInk), mixSrgb(DESTRUCTIVE[mode], backdrop, destructiveFill)],
      ["ghost", MUTED_FOREGROUND[mode], backdrop],
      ["silver", fg, SURFACES[mode]["surface-2"]],
      ["link", text, backdrop],
    ];
    for (const [variant, fore, back] of checks) {
      expect(contrastRatio(fore, back), `${variant}: ${fore} on ${back}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
