import { addPrefix, SITE_URL, type PackageManager } from "@/lib/site/install";
import { contrastRatio, onColor } from "./contrast";
import { PRESETS, type Palette, type PresetId } from "./presets";

/** A theme to export: one of the ten presets, or a custom palette (the same in both modes). */
export type ThemeSource = { preset: PresetId } | { palette: Palette };

/** Dahomey's neutral surfaces, the same as styles/tokens.css (checked by export.test.ts). */
export const SURFACES = {
  light: { "surface-1": "#ffffff", "surface-2": "#efeee8", "surface-3": "#e6e4dc" },
  dark: { "surface-1": "#151610", "surface-2": "#1d1f18", "surface-3": "#25271f" },
} as const;

/** The palettes of a source, per mode. */
export function sourcePalettes(source: ThemeSource): { light: Palette; dark: Palette } {
  if ("preset" in source) return { light: PRESETS[source.preset].light, dark: PRESETS[source.preset].dark };
  return { light: source.palette, dark: source.palette };
}

/** The theme variables of a palette, with shadcn/ui names plus Dahomey's two brand colours. */
export function themeVars(palette: Palette): Record<string, string> {
  return {
    primary: palette.primary,
    "primary-foreground": onColor(palette.primary),
    ring: palette.primary,
    "brand-2": palette.brand2,
    "brand-3": palette.brand3,
  };
}

const block = (selector: string, vars: Record<string, string>) =>
  `${selector} {\n${Object.entries(vars)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}`;

/**
 * The CSS to paste in a shadcn project's globals.css: `:root` for light, `.dark`
 * for dark, with the surfaces Dahomey components sit on, and the Tailwind
 * mapping for `bg-brand-2`, `bg-surface-1` and the others (as /r/theme installs).
 */
export function themeCss(source: ThemeSource): string {
  const { light, dark } = sourcePalettes(source);
  const mapping = ["brand-2", "brand-3", "surface-1", "surface-2", "surface-3"].map((n) => [`color-${n}`, `var(--${n})`]);
  return [
    block(":root", { ...themeVars(light), ...SURFACES.light }),
    block(".dark", { ...themeVars(dark), ...SURFACES.dark }),
    block("@theme inline", Object.fromEntries(mapping)),
  ].join("\n\n") + "\n";
}

/** URL of the shadcn `registry:theme` item served by /r/theme. */
export function themeUrl(source: ThemeSource): string {
  if ("preset" in source) return `${SITE_URL}/r/theme?preset=${source.preset}`;
  const q = (hex: string) => hex.toLowerCase().replace("#", "%23");
  const { primary, brand2, brand3 } = source.palette;
  return `${SITE_URL}/r/theme?primary=${q(primary)}&brand2=${q(brand2)}&brand3=${q(brand3)}`;
}

/** The shadcn CLI command that installs a theme. Quoted: the URL holds `&` and `?`. */
export function themeInstallCommand(source: ThemeSource, pm: PackageManager = "pnpm"): string {
  return `${addPrefix(pm)} "${themeUrl(source)}"`;
}

/** A prompt to paste into an AI assistant that applies the theme to a shadcn project. */
export function themePrompt(source: ThemeSource): string {
  const name = "preset" in source ? `le thème ${PRESETS[source.preset].label}` : "ma palette sur mesure";
  return [
    `Applique à mon projet React 19 + Tailwind v4 + shadcn/ui ${name} de Dahomey Design.`,
    `1. Installe-le avec la CLI shadcn : ${themeInstallCommand(source)}`,
    "2. Sinon, ajoute ces variables à globals.css (fusionne-les avec les blocs :root, .dark et @theme inline existants), sans toucher au reste du fichier :",
    themeCss(source).trimEnd(),
    "Garde les noms de variables de shadcn/ui pour que tous les composants suivent le thème.",
    "Style : aplats, coins de 8 px, sans ombre ni dégradé, police Geist ; respecte prefers-reduced-motion.",
  ].join("\n");
}

export type ContrastLevel = "AAA" | "AA" | "AA grand texte" | "Insuffisant";

/** WCAG contrast of the text on the primary colour, rounded down so the shown value never overstates it. */
export function primaryContrast(primary: string): { ratio: number; shown: string; level: ContrastLevel } {
  const ratio = contrastRatio(primary, onColor(primary));
  const floored = Math.floor(ratio * 10) / 10;
  const level: ContrastLevel = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA grand texte" : "Insuffisant";
  return { ratio, shown: `${floored.toFixed(1).replace(".", ",")}:1`, level };
}
