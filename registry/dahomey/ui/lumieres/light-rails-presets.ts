import { LIGHT_RAILS_DEFAULTS, type LightRailsSettings } from "./light-rails-core";

/** A named starting point: pass `preset` to <LightRails>, then override any setting by its prop. */
export type LightRailsPreset = {
  id: string;
  name: { fr: string; en: string };
  /** One line on the mood, for pickers. */
  mood: { fr: string; en: string };
  settings: LightRailsSettings;
};

const preset = <const I extends string>(id: I, name: [string, string], mood: [string, string], settings: Partial<LightRailsSettings>): LightRailsPreset & { id: I } => ({
  id,
  name: { fr: name[0], en: name[1] },
  mood: { fr: mood[0], en: mood[1] },
  settings: { ...LIGHT_RAILS_DEFAULTS, ...settings },
});

export const LIGHT_RAILS_PRESETS = [
  preset("lagune", ["Lagune", "Lagoon"], ["Bleu de nuit sur l'eau, un cœur rose pâle.", "Night blue on still water, a pale pink core."], {}),
  preset("harmattan", ["Harmattan", "Harmattan"], ["Deux rubans de sable chaud dans l'air sec.", "Two ribbons of warm sand in dry air."], {
    shape: "beams",
    motion: "flow",
    colors: ["#7a2e12", "#d9772b", "#ffd9a0", "#f2a65a"],
    background: "#120a06",
    rails: 44,
    thickness: 1,
    speed: 0.7,
    grain: 0.34,
    blur: 0.45,
    glow: 0.6,
    intensity: 1.05,
    angle: -8,
    spread: 0.55,
    seed: 21,
  }),
  preset("ganvie", ["Ganvié", "Ganvié"], ["Un plan d'eau qui file vers l'horizon.", "Water running out to the horizon."], {
    shape: "horizon",
    motion: "trails",
    colors: ["#0b6e6e", "#3fd0c0", "#e8fff8", "#3fd0c0", "#0b6e6e"],
    background: "#03100f",
    rails: 64,
    thickness: 0.9,
    speed: 0.8,
    grain: 0.16,
    blur: 0.3,
    glow: 0.5,
    intensity: 1.15,
    spread: 0.45,
    seed: 3,
  }),
  preset("nuit-d-abomey", ["Nuit d'Abomey", "Abomey night"], ["Des orbites terre cuite autour d'une étoile.", "Terracotta orbits around a small star."], {
    shape: "cosmos",
    motion: "trails",
    colors: ["#ffe2b8", "#e0703a", "#8e2f4a", "#3b2a6b"],
    background: "#07050b",
    rails: 40,
    thickness: 0.9,
    speed: 0.6,
    grain: 0.22,
    blur: 0.35,
    glow: 0.62,
    intensity: 1.15,
    angle: -14,
    spread: 0.68,
    seed: 11,
  }),
  preset("soleil-levant", ["Soleil levant", "Sunrise"], ["Des rayons qui montent, du rouge à l'ambre.", "Rays rising from red to amber."], {
    shape: "rays",
    motion: "pulse",
    colors: ["#5b1a3d", "#d1403a", "#ffb347", "#fff1c9", "#ffb347", "#d1403a"],
    background: "#0c0507",
    rails: 72,
    thickness: 0.8,
    speed: 0.6,
    grain: 0.2,
    blur: 0.2,
    glow: 0.55,
    intensity: 1,
    spread: 0.6,
    seed: 5,
  }),
  preset("indigo", ["Indigo", "Indigo"], ["Une spirale de teinture, profonde et lente.", "A dye spiral, deep and slow."], {
    shape: "spiral",
    motion: "flow",
    colors: ["#a9c6ff", "#4b5bd6", "#1d2a8a", "#6fd3ff"],
    background: "#030515",
    rails: 28,
    thickness: 1.2,
    speed: 0.5,
    grain: 0.2,
    blur: 0.4,
    glow: 0.6,
    intensity: 1.05,
    spread: 0.42,
    seed: 17,
  }),
  preset("saison-des-pluies", ["Saison des pluies", "Rainy season"], ["Une houle argentée, régulière.", "A silver swell, steady."], {
    shape: "waves",
    motion: "trails",
    colors: ["#5f7f99", "#cfe3f0", "#ffffff", "#9fb8cc"],
    background: "#060a0e",
    rails: 48,
    thickness: 0.8,
    speed: 0.9,
    grain: 0.24,
    blur: 0.3,
    glow: 0.45,
    intensity: 1.05,
    spread: 0.5,
    seed: 29,
  }),
  preset("foret-sacree", ["Forêt sacrée", "Sacred grove"], ["Des faisceaux verts sous les feuilles.", "Green shafts under the leaves."], {
    shape: "fan",
    motion: "flow",
    colors: ["#0d4d2f", "#2fa36b", "#d9f5c4", "#2fa36b"],
    background: "#020a06",
    rails: 52,
    thickness: 1,
    speed: 0.55,
    grain: 0.28,
    blur: 0.5,
    glow: 0.55,
    intensity: 1,
    angle: 18,
    spread: 0.35,
    seed: 41,
  }),
  preset("papier", ["Papier", "Paper"], ["De l'encre sur un papier clair.", "Ink on light paper."], {
    shape: "fan",
    motion: "trails",
    colors: ["#1f2a6b", "#3d50c4", "#c2573a", "#3d50c4", "#1f2a6b"],
    background: "#f4f1e8",
    rails: 60,
    thickness: 0.9,
    speed: 0.7,
    grain: 0.12,
    blur: 0.15,
    glow: 0.25,
    intensity: 0.9,
    spread: 0.55,
    seed: 13,
  }),
] as const satisfies readonly LightRailsPreset[];

export type LightRailsPresetId = (typeof LIGHT_RAILS_PRESETS)[number]["id"];

export function getLightRailsPreset(id: string | undefined): LightRailsPreset | undefined {
  return LIGHT_RAILS_PRESETS.find((p) => p.id === id);
}
