/*
 * The Dahomey gradient library: every preset is computed here from OKLCH coordinates (lightness,
 * chroma, hue), so the colours stay even and in gamut. A free series (linear, radial, conic, mesh)
 * and a series built from the ten Dahomey themes. Use them as tokens: presetCss("laterite-chaude"),
 * presetStyle(), presetTailwind(), or the gradient object itself.
 */
import {
  gradientCss,
  gradientColors,
  gradientTailwind,
  hexToOklch,
  meshLayout,
  normalizeGradient,
  oklch,
  prefersDarkText,
  type Gradient,
  type GradientKind,
} from "@/components/dahomey/lumieres/gradient-core";

export type GradientSeries = "libre" | "dahomey";

export type GradientPreset = {
  slug: string;
  name: { fr: string; en: string };
  series: GradientSeries;
  gradient: Gradient;
  /** Whether text on it reads better dark or light. */
  ink: "dark" | "light";
};

/** One colour as [lightness 0..1, chroma, hue in degrees]. */
type Lch = [number, number, number];

const hex = ([l, c, h]: Lch) => oklch(l, c, h);
const name = (fr: string, en: string) => ({ fr, en });

function preset(slug: string, n: { fr: string; en: string }, series: GradientSeries, g: Partial<Gradient> & { kind: GradientKind }): GradientPreset {
  const gradient = normalizeGradient(g);
  return { slug, name: n, series, gradient, ink: prefersDarkText(gradientColors(gradient)) ? "dark" : "light" };
}

/** Even stops, or stops at the given places. */
const stops = (colors: Lch[], at?: number[]) => colors.map((c, i) => ({ color: hex(c), at: at?.[i] ?? (i / (colors.length - 1)) * 100 }));

const linear = (slug: string, n: { fr: string; en: string }, angle: number, colors: Lch[], at?: number[]) =>
  preset(slug, n, "libre", { kind: "linear", angle, stops: stops(colors, at) });

const radial = (slug: string, n: { fr: string; en: string }, center: [number, number], colors: Lch[], at?: number[], shape: "circle" | "ellipse" = "ellipse") =>
  preset(slug, n, "libre", { kind: "radial", center: { x: center[0], y: center[1] }, shape, stops: stops(colors, at) });

const conic = (slug: string, n: { fr: string; en: string }, from: number, colors: Lch[], center: [number, number] = [50, 50], at?: number[]) =>
  preset(slug, n, "libre", { kind: "conic", angle: from, center: { x: center[0], y: center[1] }, stops: stops(colors, at) });

/** A mesh from colours, at hand-placed points or a seeded spread. */
const mesh = (slug: string, n: { fr: string; en: string }, colors: Lch[], spots?: [number, number][], seed = 3, series: GradientSeries = "libre") => {
  const layout = spots?.map(([x, y]) => ({ x, y })) ?? meshLayout(colors.length, seed);
  return preset(slug, n, series, { kind: "mesh", points: colors.map((c, i) => ({ color: hex(c), ...layout[i] })) });
};

/* ------------------------------------------------------------------ linear */

const LINEAR: GradientPreset[] = [
  linear("aube-de-cotonou", name("Aube de Cotonou", "Cotonou dawn"), 160, [[0.9, 0.06, 70], [0.81, 0.1, 30], [0.71, 0.1, 340]]),
  linear("laterite-chaude", name("Latérite chaude", "Warm laterite"), 135, [[0.74, 0.13, 60], [0.6, 0.16, 40], [0.43, 0.12, 30]]),
  linear("lagune-calme", name("Lagune calme", "Still lagoon"), 180, [[0.9, 0.04, 200], [0.68, 0.09, 215], [0.44, 0.08, 245]]),
  linear("harmattan", name("Harmattan", "Harmattan haze"), 120, [[0.93, 0.035, 85], [0.83, 0.065, 65], [0.72, 0.06, 40]]),
  linear("indigo-profond", name("Indigo profond", "Deep indigo"), 155, [[0.47, 0.17, 282], [0.31, 0.12, 272], [0.2, 0.05, 262]]),
  linear("palmeraie", name("Palmeraie", "Palm grove"), 140, [[0.83, 0.12, 125], [0.62, 0.12, 150], [0.42, 0.08, 168]]),
  linear("sable-et-sel", name("Sable et sel", "Sand and salt"), 100, [[0.96, 0.015, 90], [0.87, 0.04, 70]]),
  linear("braise", name("Braise", "Embers"), 200, [[0.28, 0.05, 30], [0.56, 0.18, 36], [0.78, 0.15, 62]]),
  linear("brume-de-mer", name("Brume de mer", "Sea mist"), 90, [[0.94, 0.025, 215], [0.87, 0.05, 185], [0.91, 0.04, 150]]),
  linear("crepuscule", name("Crépuscule", "Dusk"), 180, [[0.5, 0.12, 292], [0.64, 0.14, 350], [0.82, 0.11, 55]]),
  linear("ardoise-polie", name("Ardoise polie", "Polished slate"), 145, [[0.42, 0.02, 250], [0.31, 0.02, 252], [0.22, 0.015, 258]]),
  linear("pollen", name("Pollen", "Pollen"), 120, [[0.97, 0.06, 105], [0.89, 0.12, 88]]),
  linear("nuit-sur-ouidah", name("Nuit sur Ouidah", "Night over Ouidah"), 170, [[0.2, 0.04, 262], [0.31, 0.08, 252], [0.46, 0.1, 222]]),
  linear("the-a-la-menthe", name("Thé à la menthe", "Mint tea"), 135, [[0.94, 0.05, 150], [0.8, 0.1, 165]]),
  linear("recif", name("Récif", "Reef"), 110, [[0.82, 0.11, 35], [0.72, 0.13, 12], [0.64, 0.12, 350]]),
  linear("argile-rose", name("Argile rose", "Pink clay"), 150, [[0.9, 0.035, 35], [0.79, 0.065, 22]]),
  linear("orage-sec", name("Orage sec", "Dry storm"), 160, [[0.36, 0.03, 262], [0.48, 0.04, 220], [0.62, 0.07, 75]]),
  linear("fleuve-oueme", name("Fleuve Ouémé", "Ouémé river"), 125, [[0.72, 0.08, 195], [0.56, 0.1, 165], [0.4, 0.07, 145]]),
  linear("lavande-du-soir", name("Lavande du soir", "Evening lavender"), 165, [[0.88, 0.05, 305], [0.72, 0.1, 292]]),
  linear("acier-tiede", name("Acier tiède", "Warm steel"), 90, [[0.7, 0.012, 250], [0.82, 0.03, 65]]),
  linear("cuivre", name("Cuivre", "Copper"), 135, [[0.76, 0.1, 62], [0.56, 0.13, 45], [0.38, 0.08, 38]]),
  linear("eau-de-pluie", name("Eau de pluie", "Rainwater"), 180, [[0.97, 0.008, 230], [0.86, 0.045, 232]]),
];

/* ------------------------------------------------------------------ radial */

const RADIAL: GradientPreset[] = [
  radial("soleil-bas", name("Soleil bas", "Low sun"), [50, 100], [[0.92, 0.11, 85], [0.7, 0.17, 45], [0.33, 0.08, 22]], [0, 38, 100]),
  radial("halo-indigo", name("Halo indigo", "Indigo halo"), [50, 40], [[0.62, 0.17, 288], [0.32, 0.12, 276], [0.15, 0.035, 270]], [0, 45, 100]),
  radial("pleine-lune", name("Pleine lune", "Full moon"), [50, 45], [[0.97, 0.01, 90], [0.82, 0.02, 250], [0.28, 0.04, 262]], [0, 22, 100], "circle"),
  radial("coeur-de-braise", name("Cœur de braise", "Ember core"), [50, 55], [[0.82, 0.15, 68], [0.56, 0.19, 32], [0.19, 0.04, 25]], [0, 40, 100]),
  radial("puits-de-lumiere", name("Puits de lumière", "Light well"), [50, 0], [[0.96, 0.035, 92], [0.76, 0.035, 240], [0.55, 0.04, 250]], [0, 60, 100]),
  radial("oasis", name("Oasis", "Oasis"), [30, 70], [[0.78, 0.12, 172], [0.87, 0.07, 98], [0.94, 0.025, 85]], [0, 45, 100]),
  radial("nebuleuse", name("Nébuleuse", "Nebula"), [70, 30], [[0.66, 0.19, 342], [0.4, 0.15, 296], [0.17, 0.045, 272]], [0, 42, 100]),
  radial("goutte-de-rosee", name("Goutte de rosée", "Dewdrop"), [40, 35], [[0.99, 0.01, 180], [0.86, 0.065, 192]], [0, 100], "circle"),
  radial("abricot", name("Abricot", "Apricot"), [20, 20], [[0.94, 0.07, 75], [0.83, 0.11, 52]]),
  radial("eclipse", name("Éclipse", "Eclipse"), [50, 50], [[0.13, 0.01, 262], [0.13, 0.01, 262], [0.76, 0.14, 62], [0.21, 0.04, 30]], [0, 30, 34, 72], "circle"),
  radial("foret-sacree", name("Forêt sacrée", "Sacred forest"), [50, 115], [[0.62, 0.12, 142], [0.31, 0.065, 162], [0.17, 0.025, 172]], [0, 50, 100]),
  radial("petale", name("Pétale", "Petal"), [60, 40], [[0.94, 0.04, 352], [0.83, 0.085, 332]]),
];

/* ------------------------------------------------------------------ conic */

const wheel = (l: number, c: number, from: number, n: number): Lch[] => [...Array.from({ length: n }, (_, i): Lch => [l, c, from + (360 / n) * i]), [l, c, from]];

const CONIC: GradientPreset[] = [
  conic("rosace", name("Rosace", "Rosette"), 0, wheel(0.82, 0.1, 30, 6)),
  conic("prisme", name("Prisme", "Prism"), 90, wheel(0.72, 0.17, 0, 6)),
  conic("tournesol", name("Tournesol", "Sunflower"), 0, [[0.9, 0.14, 92], [0.72, 0.16, 58], [0.9, 0.14, 92]]),
  conic("spirale-indigo", name("Spirale indigo", "Indigo spiral"), 210, [[0.24, 0.09, 276], [0.62, 0.17, 292], [0.24, 0.09, 276]]),
  conic("eventail", name("Éventail", "Fan"), 270, [[0.86, 0.09, 45], [0.75, 0.12, 15], [0.68, 0.12, 335], [0.86, 0.09, 45]], [50, 100]),
  conic("perle", name("Perle", "Pearl"), 45, [[0.96, 0.015, 90], [0.91, 0.03, 200], [0.93, 0.03, 320], [0.96, 0.015, 90]]),
  conic("cadran-solaire", name("Cadran solaire", "Sundial"), 270, [[0.3, 0.03, 60], [0.86, 0.11, 78], [0.3, 0.03, 60]]),
  conic("metal-brosse", name("Métal brossé", "Brushed metal"), 0, [[0.86, 0.005, 250], [0.62, 0.008, 250], [0.9, 0.005, 250], [0.58, 0.008, 250], [0.86, 0.005, 250]]),
  conic("toupie", name("Toupie", "Spinning top"), 120, [[0.66, 0.14, 32], [0.72, 0.1, 200], [0.66, 0.14, 32]]),
  conic("boussole", name("Boussole", "Compass"), 0, [[0.34, 0.025, 255], [0.52, 0.04, 240], [0.34, 0.025, 255], [0.52, 0.04, 240], [0.34, 0.025, 255]]),
];

/* ------------------------------------------------------------------ mesh */

const MESH: GradientPreset[] = [
  mesh("marche-dantokpa", name("Marché de Dantokpa", "Dantokpa market"), [[0.72, 0.16, 50], [0.62, 0.19, 15], [0.88, 0.13, 95], [0.62, 0.11, 185], [0.55, 0.16, 330]], [[15, 20], [85, 15], [50, 55], [10, 90], [90, 85]]),
  mesh("wax", name("Wax", "Wax print"), [[0.66, 0.18, 32], [0.8, 0.14, 92], [0.48, 0.14, 255], [0.66, 0.13, 165]], [[20, 25], [80, 20], [75, 85], [15, 80]]),
  mesh("lagune-a-l-aube", name("Lagune à l'aube", "Lagoon at dawn"), [[0.87, 0.05, 225], [0.9, 0.07, 65], [0.77, 0.08, 200], [0.91, 0.045, 330]], [[10, 10], [85, 25], [30, 85], [90, 90]]),
  mesh("brume-pourpre", name("Brume pourpre", "Purple haze"), [[0.42, 0.15, 300], [0.62, 0.16, 340], [0.3, 0.1, 270], [0.75, 0.1, 20]], [[20, 30], [75, 20], [80, 80], [25, 85]]),
  mesh("agrumes", name("Agrumes", "Citrus"), [[0.92, 0.13, 100], [0.78, 0.16, 65], [0.86, 0.14, 130], [0.72, 0.17, 45]], [[15, 15], [85, 30], [20, 85], [80, 85]]),
  mesh("eau-profonde", name("Eau profonde", "Deep water"), [[0.22, 0.06, 250], [0.42, 0.1, 225], [0.3, 0.08, 200], [0.55, 0.09, 190], [0.18, 0.04, 265]], [[10, 15], [70, 30], [35, 70], [90, 85], [15, 95]]),
  mesh("jardin-de-the", name("Jardin de thé", "Tea garden"), [[0.9, 0.08, 135], [0.74, 0.11, 155], [0.95, 0.05, 100], [0.66, 0.09, 175]], [[20, 20], [80, 30], [40, 75], [90, 90]]),
  mesh("terre-cuite", name("Terre cuite", "Terracotta"), [[0.66, 0.13, 42], [0.8, 0.08, 60], [0.5, 0.11, 32], [0.88, 0.05, 75]], [[25, 25], [80, 20], [70, 85], [15, 80]]),
  mesh("minuit-bleu", name("Minuit bleu", "Midnight blue"), [[0.18, 0.04, 265], [0.36, 0.13, 275], [0.26, 0.08, 230], [0.5, 0.12, 300]], [[50, 10], [15, 60], [85, 55], [50, 95]]),
  mesh("fleur-de-bissap", name("Fleur de bissap", "Hibiscus bloom"), [[0.45, 0.17, 5], [0.62, 0.2, 350], [0.32, 0.12, 345], [0.8, 0.1, 20]], [[20, 20], [80, 35], [30, 85], [85, 85]]),
  mesh("nacre", name("Nacre", "Mother of pearl"), [[0.95, 0.035, 200], [0.94, 0.04, 320], [0.96, 0.045, 90], [0.92, 0.04, 260], [0.95, 0.035, 150]], [[10, 10], [90, 15], [50, 50], [15, 90], [85, 90]]),
  mesh("fumee", name("Fumée", "Smoke"), [[0.5, 0.008, 250], [0.68, 0.01, 60], [0.38, 0.012, 260], [0.8, 0.006, 90]], [[20, 20], [80, 30], [30, 85], [85, 85]]),
  mesh("mangue", name("Mangue", "Mango"), [[0.84, 0.15, 75], [0.72, 0.17, 50], [0.9, 0.12, 100], [0.62, 0.13, 140]], [[20, 30], [75, 15], [80, 75], [20, 90]]),
  mesh("orchidee", name("Orchidée", "Orchid"), [[0.78, 0.1, 320], [0.66, 0.14, 300], [0.88, 0.06, 340], [0.58, 0.12, 280]], [[15, 20], [85, 25], [30, 80], [80, 85]]),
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

/** A colour moved in OKLCH: lighter or darker, more or less chroma, the hue kept. */
function shade(hexColor: string, dl: number, cScale = 1): Lch {
  const [l, c, h] = hexToOklch(hexColor) ?? [0.5, 0, 0];
  return [Math.min(0.97, Math.max(0.12, l + dl)), c * cScale, h];
}

const THEMES: GradientPreset[] = (Object.keys(THEME_PALETTES) as ThemePaletteId[]).flatMap((id, i) => {
  const { label, colors } = THEME_PALETTES[id];
  const [p, b2, b3] = colors;
  return [
    // A deep mesh: the primary in the lead, both brand colours, a dark ground.
    mesh(
      `theme-${id}`,
      name(`${label.fr}, maillage`, `${label.en} mesh`),
      [shade(p, -0.02, 1.05), shade(b2, 0, 0.95), shade(p, -0.3, 0.7), shade(b3, 0.05, 0.9), shade(b2, -0.25, 0.6)],
      [[18, 22], [82, 18], [50, 92], [86, 78], [12, 82]],
      i + 1,
      "dahomey",
    ),
    // A soft linear wash, light enough to carry dark text.
    preset(`theme-${id}-voile`, name(`${label.fr}, voile`, `${label.en} veil`), "dahomey", {
      kind: "linear",
      angle: 135,
      stops: [
        { color: hex(shade(p, 0.4, 0.35)), at: 0 },
        { color: hex(shade(b2, 0.38, 0.35)), at: 55 },
        { color: hex(shade(b3, 0.4, 0.35)), at: 100 },
      ],
    }),
  ];
});

/** Every preset: 22 linear, 12 radial, 10 conic, 14 mesh, and 20 from the Dahomey themes. */
export const GRADIENT_PRESETS: GradientPreset[] = [...THEMES, ...LINEAR, ...RADIAL, ...CONIC, ...MESH];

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
