/*
 * The Dahomey gradient library: every preset is computed here from OKLCH coordinates (lightness,
 * chroma, hue), so the colours stay even and in gamut. Tight palettes (neighbouring hues, one quiet
 * accent), calm grounds with one or two soft masses, light and dark versions of every mood. Use them as tokens: presetCss("laterite-nuit"),
 * presetStyle(), presetTailwind(), or the gradient object itself.
 */
import {
  gradientCss,
  gradientColors,
  gradientTailwind,
  hexToOklch,
  MAX_COLORS,
  normalizeGradient,
  oklch,
  prefersDarkText,
  type Gradient,
  type GradientKind,
} from "@/components/dahomey/lumieres/gradient-core";

/** The moods the library is sorted by; « dahomey » is the series built from the ten themes. */
export type GradientMood = "aube" | "terre" | "indigo" | "lagune" | "papier" | "subtil" | "dahomey";
export type GradientSeries = "libre" | "dahomey";

export const MOODS: { id: GradientMood; label: { fr: string; en: string } }[] = [
  { id: "aube", label: { fr: "Aube", en: "Dawn" } },
  { id: "terre", label: { fr: "Latérite et terre cuite", en: "Laterite and terracotta" } },
  { id: "indigo", label: { fr: "Indigo et nuit", en: "Indigo and night" } },
  { id: "lagune", label: { fr: "Lagune", en: "Lagoon" } },
  { id: "papier", label: { fr: "Papier et ivoire", en: "Paper and ivory" } },
  { id: "subtil", label: { fr: "Subtils, pour l'interface", en: "Subtle, for interfaces" } },
  { id: "dahomey", label: { fr: "Thèmes Dahomey", en: "Dahomey themes" } },
];

export type GradientPreset = {
  slug: string;
  name: { fr: string; en: string };
  mood: GradientMood;
  series: GradientSeries;
  /** Made for a light page or a dark one. */
  tone: "light" | "dark";
  gradient: Gradient;
  /** Whether text on it reads better dark or light. */
  ink: "dark" | "light";
};

/** One colour as [lightness 0..1, chroma, hue in degrees]. */
type Lch = [number, number, number];
type Name = { fr: string; en: string };

const hex = ([l, c, h]: Lch) => oklch(l, c, h);
const name = (fr: string, en: string): Name => ({ fr, en });

function preset(slug: string, n: Name, mood: GradientMood, g: Partial<Gradient> & { kind: GradientKind }): GradientPreset {
  const gradient = normalizeGradient(g);
  const ink = prefersDarkText(gradientColors(gradient)) ? "dark" : "light";
  return { slug, name: n, mood, series: mood === "dahomey" ? "dahomey" : "libre", tone: ink === "dark" ? "light" : "dark", gradient, ink };
}

/** Stops at the given places (even when missing). */
const stops = (colors: Lch[], at?: number[]) => colors.map((c, i) => ({ color: hex(c), at: at?.[i] ?? (i / (colors.length - 1)) * 100 }));

const linear = (mood: GradientMood, slug: string, n: Name, angle: number, colors: Lch[], at?: number[]) => preset(slug, n, mood, { kind: "linear", angle, stops: stops(colors, at) });

const radial = (mood: GradientMood, slug: string, n: Name, center: [number, number], colors: Lch[], at?: number[], shape: "circle" | "ellipse" = "ellipse") =>
  preset(slug, n, mood, { kind: "radial", center: { x: center[0], y: center[1] }, shape, stops: stops(colors, at) });

const conic = (mood: GradientMood, slug: string, n: Name, from: number, center: [number, number], colors: Lch[], at?: number[]) =>
  preset(slug, n, mood, { kind: "conic", angle: from, center: { x: center[0], y: center[1] }, stops: stops(colors, at) });

/**
 * A calm ground with one or two soft masses of colour: the ground sits at the four corners (the
 * corner under a mass is left out), the masses where they are placed.
 */
const masses = (mood: GradientMood, slug: string, n: Name, ground: Lch, spots: [Lch, number, number][]) => {
  const corners: [number, number][] = [
    [0, 0],
    [100, 0],
    [0, 100],
    [100, 100],
  ];
  const free = corners.filter(([x, y]) => !spots.some(([, sx, sy]) => Math.hypot(sx - x, sy - y) < 32));
  const points = [...free.map(([x, y]) => ({ color: hex(ground), x, y })), ...spots.map(([c, x, y]) => ({ color: hex(c), x, y }))];
  return preset(slug, n, mood, { kind: "mesh", points: points.slice(0, MAX_COLORS) });
};

/* ------------------------------------------------------------------ aube */

const AUBE: GradientPreset[] = [
  masses("aube", "aube-ivoire", name("Aube ivoire", "Ivory dawn"), [0.975, 0.012, 85], [
    [[0.9, 0.05, 58], 22, -14],
    [[0.93, 0.032, 28], 108, 6],
  ]),
  linear("aube", "aube-rosee", name("Rosée du matin", "Morning dew"), 180, [[0.975, 0.012, 80], [0.94, 0.03, 50], [0.91, 0.045, 32]], [0, 62, 100]),
  radial("aube", "aube-haute", name("Lever", "Sunrise"), [50, 0], [[0.9, 0.065, 55], [0.95, 0.03, 68], [0.977, 0.01, 85]], [0, 42, 100]),
  masses("aube", "aube-sombre", name("Avant l'aube", "Before dawn"), [0.19, 0.02, 300], [
    [[0.5, 0.1, 46], 50, 118],
    [[0.26, 0.035, 345], 110, -8],
  ]),
  linear("aube", "aube-horizon", name("Horizon", "Horizon"), 180, [[0.16, 0.015, 285], [0.21, 0.03, 325], [0.4, 0.075, 45]], [0, 58, 100]),
  radial("aube", "aube-braise", name("Première lueur", "First light"), [50, 112], [[0.55, 0.11, 52], [0.3, 0.055, 38], [0.17, 0.02, 30]], [0, 40, 100]),
];

/* ------------------------------------------------------------------ latérite et terre cuite */

const TERRE: GradientPreset[] = [
  masses("terre", "terre-cuite-claire", name("Terre cuite claire", "Pale terracotta"), [0.955, 0.018, 75], [
    [[0.82, 0.06, 48], -8, 112],
    [[0.9, 0.038, 64], 104, 84],
  ]),
  linear("terre", "sable-chaud", name("Sable chaud", "Warm sand"), 160, [[0.965, 0.015, 82], [0.91, 0.035, 66], [0.85, 0.055, 52]]),
  radial("terre", "argile", name("Argile", "Clay"), [82, 18], [[0.84, 0.065, 45], [0.91, 0.035, 60], [0.95, 0.018, 72]], [0, 38, 100]),
  masses("terre", "laterite-nuit", name("Latérite au crépuscule", "Laterite dusk"), [0.18, 0.022, 40], [
    [[0.47, 0.12, 42], -4, 112],
    [[0.3, 0.05, 58], 100, -10],
  ]),
  linear("terre", "braise-lente", name("Braise lente", "Slow embers"), 200, [[0.17, 0.018, 35], [0.28, 0.055, 38], [0.48, 0.11, 46]], [0, 58, 100]),
  radial("terre", "four-a-pain", name("Four à pain", "Bread oven"), [28, 100], [[0.55, 0.13, 46], [0.32, 0.07, 38], [0.18, 0.022, 35]], [0, 36, 82]),
];

/* ------------------------------------------------------------------ indigo et nuit */

const INDIGO: GradientPreset[] = [
  masses("indigo", "indigo-encre", name("Encre indigo", "Indigo ink"), [0.17, 0.028, 270], [
    [[0.38, 0.11, 276], 104, -12],
    [[0.26, 0.04, 215], -10, 108],
  ]),
  linear("indigo", "nuit-profonde", name("Nuit profonde", "Deep night"), 180, [[0.14, 0.018, 265], [0.2, 0.045, 272], [0.29, 0.085, 278]], [0, 58, 100]),
  radial("indigo", "halo-nocturne", name("Halo nocturne", "Night halo"), [50, 0], [[0.4, 0.12, 280], [0.24, 0.065, 275], [0.15, 0.02, 268]], [0, 40, 100]),
  masses("indigo", "brume-indigo", name("Brume indigo", "Indigo mist"), [0.965, 0.008, 270], [
    [[0.86, 0.04, 280], 104, -10],
    [[0.92, 0.025, 235], -10, 110],
  ]),
  linear("indigo", "lavis-indigo", name("Lavis indigo", "Indigo wash"), 135, [[0.975, 0.006, 260], [0.93, 0.022, 270], [0.88, 0.04, 278]]),
  radial("indigo", "clair-de-lune", name("Clair de lune", "Moonlight"), [50, 28], [[0.99, 0.004, 260], [0.93, 0.022, 265], [0.87, 0.038, 272]], [0, 50, 100], "circle"),
];

/* ------------------------------------------------------------------ lagune */

const LAGUNE: GradientPreset[] = [
  masses("lagune", "lagune-matin", name("Lagune au matin", "Lagoon morning"), [0.965, 0.012, 195], [
    [[0.85, 0.048, 192], 106, 108],
    [[0.92, 0.03, 165], -10, -8],
  ]),
  linear("lagune", "eau-calme", name("Eau calme", "Still water"), 180, [[0.975, 0.008, 200], [0.91, 0.03, 196], [0.85, 0.047, 200]]),
  radial("lagune", "reflet", name("Reflet", "Reflection"), [18, 18], [[0.87, 0.05, 182], [0.93, 0.025, 192], [0.965, 0.01, 200]], [0, 40, 100]),
  masses("lagune", "lagune-nuit", name("Lagune, nuit", "Lagoon night"), [0.18, 0.022, 218], [
    [[0.41, 0.075, 196], 100, 116],
    [[0.28, 0.04, 168], -8, -10],
  ]),
  linear("lagune", "eau-profonde", name("Eau profonde", "Deep water"), 0, [[0.14, 0.018, 228], [0.2, 0.035, 212], [0.3, 0.06, 200]], [0, 52, 100]),
  radial("lagune", "pirogue", name("Pirogue", "Dugout"), [50, 106], [[0.48, 0.085, 192], [0.28, 0.048, 205], [0.16, 0.02, 220]], [0, 40, 100]),
];

/* ------------------------------------------------------------------ papier et ivoire */

const PAPIER: GradientPreset[] = [
  masses("papier", "ivoire", name("Ivoire", "Ivory"), [0.975, 0.009, 85], [
    [[0.94, 0.024, 72], 108, -6],
    [[0.955, 0.02, 98], -8, 108],
  ]),
  linear("papier", "papier-chiffon", name("Papier chiffon", "Rag paper"), 180, [[0.985, 0.005, 90], [0.955, 0.012, 80]]),
  radial("papier", "coton", name("Coton", "Cotton"), [50, 0], [[0.995, 0.003, 90], [0.975, 0.008, 86], [0.958, 0.012, 82]], [0, 55, 100]),
  linear("papier", "lin", name("Lin", "Linen"), 135, [[0.955, 0.014, 82], [0.93, 0.02, 72]]),
  masses("papier", "craie", name("Craie", "Chalk"), [0.97, 0.005, 250], [
    [[0.94, 0.012, 240], 104, -6],
    [[0.962, 0.013, 88], -6, 106],
  ]),
  conic("papier", "velin", name("Vélin", "Vellum"), 210, [50, 118], [[0.975, 0.009, 85], [0.945, 0.02, 68], [0.975, 0.009, 85]]),
];

/* ------------------------------------------------------------------ subtils */

const SUBTIL: GradientPreset[] = [
  linear("subtil", "gris-tiede", name("Gris tiède", "Warm grey"), 180, [[0.985, 0.003, 90], [0.96, 0.005, 85]]),
  radial("subtil", "ardoise-claire", name("Ardoise claire", "Pale slate"), [50, 0], [[0.95, 0.012, 250], [0.975, 0.006, 250], [0.985, 0.003, 250]], [0, 45, 100]),
  masses("subtil", "brume-neutre", name("Brume neutre", "Neutral haze"), [0.975, 0.004, 250], [
    [[0.952, 0.009, 262], 104, -6],
    [[0.962, 0.009, 80], -6, 106],
  ]),
  linear("subtil", "graphite", name("Graphite", "Graphite"), 180, [[0.22, 0.006, 260], [0.17, 0.004, 260]]),
  radial("subtil", "encre-douce", name("Encre douce", "Soft ink"), [50, 0], [[0.27, 0.012, 262], [0.2, 0.007, 260], [0.17, 0.004, 260]], [0, 45, 100]),
  masses("subtil", "fumee-sombre", name("Fumée sombre", "Dark smoke"), [0.185, 0.005, 260], [
    [[0.245, 0.014, 272], 104, -8],
    [[0.215, 0.011, 60], -8, 108],
  ]),
  conic("subtil", "cadran", name("Cadran", "Dial"), 0, [50, 50], [[0.2, 0.006, 260], [0.235, 0.01, 262], [0.2, 0.006, 260], [0.235, 0.01, 262], [0.2, 0.006, 260]]),
];

/* ------------------------------------------------------------------ Dahomey themes */

/** The brand colours of the ten Dahomey themes (light-mode values; see the « Thèmes » page). */
export const THEME_PALETTES = {
  laterite: { label: name("Latérite", "Laterite"), colors: ["#c4521a", "#6f60e6", "#3d9a8b"] },
  kente: { label: name("Kente", "Kente"), colors: ["#238052", "#d4542f", "#e0b13b"] },
  ouidah: { label: name("Ouidah", "Ouidah"), colors: ["#3172e0", "#36a7a0", "#e0692b"] },
  encre: { label: name("Encre", "Ink"), colors: ["#14171a", "#9aa6b2", "#6f60e6"] },
  indigo: { label: name("Indigo", "Indigo"), colors: ["#5b4bd6", "#3d9a8b", "#d4542f"] },
  abomey: { label: name("Abomey", "Abomey"), colors: ["#b3301f", "#2f7d5b", "#3a5fb0"] },
  ganvie: { label: name("Ganvié", "Ganvié"), colors: ["#13788a", "#8a6a4f", "#3172e0"] },
  sahel: { label: name("Sahel", "Sahel"), colors: ["#9a5a2c", "#5f8a8b", "#8c4a3a"] },
  baobab: { label: name("Baobab", "Baobab"), colors: ["#5f7a24", "#8a6a4f", "#c27a4a"] },
  nuit: { label: name("Nuit", "Night"), colors: ["#2b2a6b", "#6f60e6", "#36a7a0"] },
} as const;

export type ThemePaletteId = keyof typeof THEME_PALETTES;

const lch = (hexColor: string): Lch => hexToOklch(hexColor) ?? [0.5, 0, 0];

/**
 * Each theme twice: a dark ground tinted by the primary with one mass of the primary and a quiet
 * accent of the second colour, and the light counterpart.
 */
const THEMES: GradientPreset[] = (Object.keys(THEME_PALETTES) as ThemePaletteId[]).flatMap((id) => {
  const { label, colors } = THEME_PALETTES[id];
  const [, pc, ph] = lch(colors[0]);
  const [, ac, ah] = lch(colors[1]);
  const c = Math.min(pc, 0.15);
  return [
    masses("dahomey", `theme-${id}`, name(`Thème ${label.fr}, sombre`, `${label.en} theme, dark`), [0.17, Math.min(c * 0.2, 0.03), ph], [
      [[0.48, c * 0.85, ph], 6, -14],
      [[0.28, Math.min(ac, 0.12) * 0.35, ah], 108, 110],
    ]),
    masses("dahomey", `theme-${id}-jour`, name(`Thème ${label.fr}, clair`, `${label.en} theme, light`), [0.975, Math.min(c * 0.06, 0.01), ph], [
      [[0.87, c * 0.36, ph], 6, -14],
      [[0.93, Math.min(ac, 0.12) * 0.2, ah], 108, 110],
    ]),
  ];
});

/** Every preset, by mood: six moods of six or seven, and the ten Dahomey themes by night and by day. */
export const GRADIENT_PRESETS: GradientPreset[] = [...AUBE, ...TERRE, ...INDIGO, ...LAGUNE, ...PAPIER, ...SUBTIL, ...THEMES];

const BY_SLUG = new Map(GRADIENT_PRESETS.map((p) => [p.slug, p]));

/** A preset by slug; undefined when there is none. */
export function getPreset(slug: string): GradientPreset | undefined {
  return BY_SLUG.get(slug);
}

/** The CSS `background` value of a preset. */
export function presetCss(slug: string): string {
  const p = getPreset(slug);
  return p ? gradientCss(p.gradient) : "transparent";
}

/** A style object that paints a preset: `<div style={presetStyle("braise")} />`. */
export function presetStyle(slug: string): { background: string } {
  return { background: presetCss(slug) };
}

/** Tailwind classes that paint a preset (arbitrary values). */
export function presetTailwind(slug: string): string {
  const p = getPreset(slug);
  return p ? gradientTailwind(p.gradient) : "";
}

/**
 * A gradient that follows the current theme through its CSS variables (--primary, --brand-2,
 * --brand-3, --background): it changes with the theme, light or dark, without new code.
 */
export function themeGradientCss(kind: GradientKind = "mesh", angle = 135): string {
  const p = "var(--primary)";
  const b2 = "var(--brand-2, var(--primary))";
  const b3 = "var(--brand-3, var(--primary))";
  switch (kind) {
    case "linear":
      return `linear-gradient(${angle}deg, ${p}, ${b2} 55%, ${b3})`;
    case "radial":
      return `radial-gradient(ellipse at 50% 0%, ${p}, ${b2} 45%, var(--background) 100%)`;
    case "conic":
      return `conic-gradient(from ${angle}deg at 50% 50%, ${p}, ${b2}, ${b3}, ${p})`;
    case "mesh":
      return `radial-gradient(at 18% 22%, ${p} 0px, transparent 55%), radial-gradient(at 82% 18%, ${b2} 0px, transparent 55%), radial-gradient(at 70% 88%, ${b3} 0px, transparent 55%), var(--background)`;
  }
}
