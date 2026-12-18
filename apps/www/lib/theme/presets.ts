export type Mode = "dark" | "light";

export type PresetId =
  | "laterite"
  | "kente"
  | "ouidah"
  | "encre"
  | "indigo"
  | "abomey"
  | "ganvie"
  | "sahel"
  | "baobab"
  | "nuit";

/** Brand colours of a theme, as lowercase `#rrggbb`. */
export type Palette = { primary: string; brand2: string; brand3: string };

export type Preset = { dark: Palette; light: Palette; label: string };

const same = (palette: Palette) => ({ dark: palette, light: palette });

/**
 * The ten Dahomey themes. Every primary keeps a contrast of at least 4.5 with
 * the text colour chosen by `onColor`, in both modes (see presets.test.ts).
 */
export const PRESETS: Record<PresetId, Preset> = {
  // Red laterite earth of Abomey (default).
  laterite: { label: "Latérite", ...same({ primary: "#c4521a", brand2: "#6f60e6", brand3: "#3d9a8b" }) },
  // Woven kente strips.
  kente: { label: "Kente", ...same({ primary: "#238052", brand2: "#d4542f", brand3: "#e0b13b" }) },
  // The ocean at Ouidah.
  ouidah: { label: "Ouidah", ...same({ primary: "#3172e0", brand2: "#36a7a0", brand3: "#e0692b" }) },
  // Ice and silver ink; the primary flips to near-black in light mode.
  encre: {
    label: "Encre",
    dark: { primary: "#e9eef2", brand2: "#9aa6b2", brand3: "#6f60e6" },
    light: { primary: "#14171a", brand2: "#9aa6b2", brand3: "#6f60e6" },
  },
  // Indigo dye, the colour of Ifa cloth.
  indigo: {
    label: "Indigo",
    dark: { primary: "#6f60e6", brand2: "#3d9a8b", brand3: "#d4542f" },
    light: { primary: "#5b4bd6", brand2: "#3d9a8b", brand3: "#d4542f" },
  },
  // Royal red of the Abomey appliqué hangings, with their green and blue.
  abomey: {
    label: "Abomey",
    dark: { primary: "#d0402f", brand2: "#2f7d5b", brand3: "#3a5fb0" },
    light: { primary: "#b3301f", brand2: "#2f7d5b", brand3: "#3a5fb0" },
  },
  // Lagoon water of Ganvié, wooden stilts, open sky.
  ganvie: {
    label: "Ganvié",
    dark: { primary: "#1f9bb0", brand2: "#8a6a4f", brand3: "#3172e0" },
    light: { primary: "#13788a", brand2: "#8a6a4f", brand3: "#3172e0" },
  },
  // Sahel sand and ochre (camel, never gold), sage and clay.
  sahel: {
    label: "Sahel",
    dark: { primary: "#c98552", brand2: "#5f8a8b", brand3: "#8c4a3a" },
    light: { primary: "#9a5a2c", brand2: "#5f8a8b", brand3: "#8c4a3a" },
  },
  // Baobab leaves and bark.
  baobab: {
    label: "Baobab",
    dark: { primary: "#7f9a3d", brand2: "#8a6a4f", brand3: "#c27a4a" },
    light: { primary: "#5f7a24", brand2: "#8a6a4f", brand3: "#c27a4a" },
  },
  // Night sky: moonlit periwinkle in dark mode, deep night blue in light mode.
  nuit: {
    label: "Nuit",
    dark: { primary: "#9aa7ff", brand2: "#6f60e6", brand3: "#36a7a0" },
    light: { primary: "#2b2a6b", brand2: "#6f60e6", brand3: "#36a7a0" },
  },
};

export const PRESET_IDS = Object.keys(PRESETS) as PresetId[];

export const DEFAULT_PRESET: PresetId = "laterite";
export const DEFAULT_MODE: Mode = "dark";

export const STORAGE_KEYS = {
  mode: "dahomey:mode",
  preset: "dahomey:preset",
  custom: "dahomey:custom",
} as const;

export function isPresetId(value: unknown): value is PresetId {
  return typeof value === "string" && Object.hasOwn(PRESETS, value);
}

export function isMode(value: unknown): value is Mode {
  return value === "dark" || value === "light";
}

export function isHex(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

export function isPalette(value: unknown): value is Palette {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Record<string, unknown>;
  return isHex(p.primary) && isHex(p.brand2) && isHex(p.brand3);
}
