/**
 * Cojeev, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** Palette roles are computed in sRGB. Contrast changes inks and boundaries,
 * never a CSS filter over the page or the user's images. */
export const palettes = [
  { id: "paper", name: "Paper", description: "Warm paper, crisp ink", light: ["var(--primary)", "var(--background)", "var(--primary)"], dark: ["var(--foreground)", "var(--foreground)", "var(--primary)"], accents: ["var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--primary)"] },
  { id: "tide", name: "Tide", description: "Clear blue, sea glass", light: ["var(--background)", "var(--background)", "var(--primary)"], dark: ["var(--primary)", "var(--primary)", "var(--primary)"], accents: ["var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--primary)"] },
  { id: "grove", name: "Grove", description: "Leaf greens, quiet light", light: ["var(--brand-3)", "var(--background)", "var(--brand-3)"], dark: ["var(--brand-3)", "var(--brand-3)", "var(--brand-3)"], accents: ["var(--destructive)", "var(--brand-3)", "var(--primary)", "var(--primary)"] },
  { id: "clay", name: "Clay", description: "Terracotta, golden warmth", light: ["var(--primary)", "var(--background)", "var(--primary)"], dark: ["var(--primary)", "var(--destructive)", "var(--primary)"], accents: ["var(--primary)", "var(--brand-3)", "var(--primary)", "var(--primary)"] },
  { id: "orchid", name: "Orchid", description: "Lavender, soft violet", light: ["var(--background)", "var(--background)", "var(--brand-2)"], dark: ["var(--brand-2)", "var(--brand-2)", "var(--brand-2)"], accents: ["var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--primary)"] },
  { id: "graphite", name: "Graphite", description: "Cool neutrals, clean focus", light: ["var(--background)", "var(--background)", "var(--background)"], dark: ["var(--primary)", "var(--primary)", "var(--primary)"], accents: ["var(--destructive)", "var(--brand-3)", "var(--primary)", "var(--primary)"] },
] as const;
export type PaletteName = typeof palettes[number]["id"];
export type AppearanceSettings = { palette: PaletteName; contrast: number };
export const defaultAppearance: AppearanceSettings = Object.freeze({ palette: "paper", contrast: 60 });

export function normalizeAppearance(value: unknown): AppearanceSettings {
  const input = value && typeof value === "object" ? value as Partial<AppearanceSettings> : {};
  return {
    palette: palettes.some(p => p.id === input.palette) ? input.palette! : defaultAppearance.palette,
    contrast: typeof input.contrast === "number" && Number.isFinite(input.contrast) ? Math.max(0, Math.min(100, input.contrast)) : defaultAppearance.contrast,
  };
}
function rgb(hex: string): number[] { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
export function mixColor(a: string, b: string, amount: number): string {
  const av = rgb(a), bv = rgb(b);
  return "#" + av.map((v, i) => Math.round(v + (bv[i] - v) * Math.max(0, Math.min(1, amount))).toString(16).padStart(2, "0")).join("");
}
export function luminance(hex: string): number {
  const channels = rgb(hex).map(v => { const c = v / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
/** Nearest blend toward the mode's ink that clears every supplied surface. */
export function readableInk(seed: string, surfaces: readonly string[], target: number, dark: boolean): string {
  const end = dark ? "var(--background)" : "var(--foreground)";
  if (surfaces.every(bg => contrastRatio(seed, bg) >= target)) return seed;
  let low = 0, high = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2;
    if (surfaces.every(bg => contrastRatio(mixColor(seed, end, mid), bg) >= target)) high = mid;
    else low = mid;
  }
  return mixColor(seed, end, high);
}

export function appearanceTokens(settings: AppearanceSettings, mode: "light" | "dark"): Record<string, string> {
  const normalized = normalizeAppearance(settings);
  const palette = palettes.find(p => p.id === normalized.palette)!;
  const dark = mode === "dark", amount = normalized.contrast / 100;
  const [canvas, paper, inset] = palette[mode];
  const surfaces = [canvas, paper, inset];
  const seed = dark ? "var(--muted-foreground)" : "var(--muted-foreground)";
  const text = readableInk(seed, surfaces, 8 + amount * 7, dark);
  const secondary = readableInk(seed, surfaces, 5 + amount * 4, dark);
  const muted = readableInk(seed, surfaces, 4.6 + amount * 2.4, dark);
  const edge = readableInk(inset, surfaces, 3.1 + amount * 1.8, dark);
  const line = readableInk(inset, [canvas, paper], 1.45 + amount * .9, dark);
  const [pink, olive, blue, yellow] = palette.accents;
  const tint = (accent: string, weight = dark ? .12 : .13) => mixColor(paper, accent, weight);
  const selection = tint(pink, dark ? .17 : .24);
  const selectionInk = readableInk(text, [selection], 7 + amount * 3, dark);
  const accentInk = "var(--primary)";
  const tokens: Record<string, string> = {
    "--v-canvas": canvas, "--v-paper": paper, "--v-beige": inset,
    "--v-beige-2": mixColor(canvas, inset, .55), "--v-cream-pill": paper,
    "--v-text": text, "--v-text-2": secondary, "--v-text-3": muted,
    "--v-ink": text, "--v-ink-soft": secondary, "--v-on-ink": canvas,
    "--v-border": line, "--v-edge": edge, "--v-on-accent": accentInk,
    "--v-brand": readableInk(pink, surfaces, 4.6, dark),
    "--v-accent-ink": readableInk(pink, surfaces, 4.6 + amount * 2, dark),
    "--v-olive-ink": readableInk(olive, surfaces, 4.6 + amount * 2, dark),
    "--v-disabled-face": inset, "--v-disabled-ink": muted, "--v-disabled-edge": edge,
    "--v-disabled-fill": inset, "--btn-disabled-ink": muted, "--unavail-ink": muted,
    "--alert-ink": secondary, "--nav-group-ink": muted,
    "--v-skel-face": inset, "--v-skel-sheen": paper, "--v-skel-edge": line,
    "--sel-bg": selection, "--sel-ink": selectionInk,
    "--sel-edge": readableInk(pink, [...surfaces, selection], 3.1, dark),
    "--switch-knob": paper, "--switch-knob-on": accentInk,
    "--v-structure": "var(--primary)", "--on-structure": "var(--background)", "--structure-text": "var(--primary)",
    "--structure-quiet": "var(--primary)", "--structure-line": "var(--muted-foreground)", "--v-sidebar-muted": "var(--primary)",
    "--surface-quiet": paper, "--surface-work": tint(blue), "--surface-automation": tint(yellow),
    "--surface-memory": tint(olive), "--surface-library": tint(pink), "--surface-ai": tint(blue), "--surface-alert": tint("var(--destructive)"),
    "--v-danger": "var(--destructive)", "--v-danger-fill": "var(--destructive)", "--v-danger-ink": readableInk("var(--destructive)", surfaces, 4.6, dark),
    "--v-danger-soft": tint("var(--destructive)"), "--v-scrim": dark ? "rgba(0,0,0,.66)" : "color-mix(in srgb, var(--primary) 46%, transparent)",
    "--glide-bg": "var(--primary)", "--glide-fg": "var(--background)",
    "--card": "var(--v-paper)", "--popover": "var(--v-paper)",
    "--accent-foreground": "var(--v-on-accent)", "--destructive": "var(--v-danger-fill)",
  };
  ["pink", "olive", "blue", "yellow"].forEach((tone, i) => {
    const color = palette.accents[i];
    tokens[`--v-${tone}`] = color;
    tokens[`--v-${tone}-deep`] = mixColor(color, "var(--primary)", .12);
    tokens[`--v-${tone}-soft`] = tint(color, dark ? .15 : .24);
  });
  ["ok", "warn", "danger", "info", "pending"].forEach((state, i) => {
    const color = [olive, yellow, "var(--destructive)", blue, secondary][i];
    const bg = tint(color);
    tokens[`--status-${state}-bg`] = bg;
    tokens[`--status-${state}-ink`] = readableInk(color, [bg], 5 + amount * 2, dark);
  });
  return tokens;
}
