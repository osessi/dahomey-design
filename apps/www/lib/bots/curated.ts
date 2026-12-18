import type { Bot3DAccessory, Bot3DEyes, Bot3DKind } from "@/registry/dahomey/ui/bot-3d/motion";
import { BOT3D_ACCESSORIES_FOR, BOT3D_EYES_FOR, BOT3D_KINDS } from "@/registry/dahomey/ui/bot-3d/motion";

/** Theme colours a bot can wear: the body takes any, the light (eyes, rings) all but ink. */
export const BOT_TONES = ["primary", "brand-2", "brand-3", "ink"] as const;
export type BotTone = (typeof BOT_TONES)[number];
export const BOT_LIGHTS = ["primary", "brand-2", "brand-3"] as const;
export type BotLight = (typeof BOT_LIGHTS)[number];

/** The CSS each theme colour reads. */
export const TONE_VAR: Record<BotTone, string> = {
  primary: "var(--primary)",
  "brand-2": "var(--brand-2)",
  "brand-3": "var(--brand-3)",
  ink: "var(--foreground)",
};

/** Everything that makes one bot: body, eyes, accessory, a variation and two theme colours. */
export interface BotDesign {
  kind: Bot3DKind;
  eyes: Bot3DEyes;
  accessory: Bot3DAccessory;
  /** -1..1, a small variation of proportions. */
  variant: number;
  tone: BotTone;
  light: BotLight;
}

/** Colour pairs: any body tone with a different light. */
const COLOUR_PAIRS = BOT_TONES.length * BOT_LIGHTS.length - BOT_LIGHTS.length;

/** Distinct designs, counting the variation out: each body with the eyes and accessories it offers. */
export const BOT_COMBINATIONS = BOT3D_KINDS.reduce(
  (sum, kind) => sum + BOT3D_EYES_FOR[kind].length * BOT3D_ACCESSORIES_FOR[kind].length * COLOUR_PAIRS,
  0,
);

export type CuratedBot = {
  /** The bot's name, also its seed. */
  seed: string;
  /** What such an agent would do in a product. */
  role: string;
  design: BotDesign;
};

const d = (kind: Bot3DKind, eyes: Bot3DEyes, accessory: Bot3DAccessory, tone: BotTone, light: BotLight, variant: number): BotDesign => ({
  kind,
  eyes,
  accessory,
  tone,
  light,
  variant,
});

/** The bots of the /bots page: one per kind of agent a SaaS product shows, three per body. */
export const CURATED_BOTS: CuratedBot[] = [
  { seed: "Agbo", role: "Support client", design: d("cube", "almond", "headphones", "primary", "brand-2", 0.2) },
  { seed: "Sènami", role: "Ventes", design: d("android", "almond", "none", "primary", "brand-2", 0.2) },
  { seed: "Dossou", role: "Facturation", design: d("monitor", "pixel", "none", "ink", "primary", 0.3) },
  { seed: "Ayaba", role: "Recrutement", design: d("capsule", "round", "antenna", "brand-3", "primary", -0.3) },
  { seed: "Houénou", role: "Traduction", design: d("orb", "almond", "none", "brand-3", "brand-2", -0.4) },
  { seed: "Codeur", role: "Revue de code", design: d("cube", "visor", "antenna", "brand-2", "primary", 0) },
  { seed: "Mahougnon", role: "Recherche", design: d("kinetic", "lens", "none", "brand-3", "brand-2", 0) },
  { seed: "Planif", role: "Planning", design: d("capsule", "pill", "none", "primary", "brand-3", 0.5) },
  { seed: "Lègba", role: "Juridique", design: d("android", "visor", "headphones", "ink", "brand-3", -0.4) },
  { seed: "Datanou", role: "Analyse de données", design: d("monitor", "round", "antenna", "brand-2", "brand-3", -0.3) },
  { seed: "Zinsou", role: "Marketing", design: d("blob", "pill", "antenna", "brand-3", "primary", 0.4) },
  { seed: "Gardien", role: "Sécurité", design: d("kinetic", "visor", "none", "ink", "primary", 0) },
  { seed: "Tossè", role: "Onboarding", design: d("drone", "almond", "headphones", "primary", "brand-3", 0) },
  { seed: "Écho", role: "Assistant vocal", design: d("drone", "almond", "none", "brand-2", "primary", 0.2) },
  { seed: "Kpèvi", role: "Rédaction", design: d("capsule", "almond", "headphones", "brand-2", "brand-3", 0.1) },
  { seed: "Opérateur", role: "Ops et alertes", design: d("monitor", "pixel", "headphones", "primary", "brand-2", 0.6) },
  { seed: "Nanà", role: "Santé et bien-être", design: d("blob", "round", "none", "primary", "brand-2", 0.6) },
  { seed: "Comptable", role: "Comptabilité", design: d("kinetic", "round", "none", "brand-2", "brand-3", 0) },
  { seed: "Fifamè", role: "Tutorat", design: d("blob", "dot", "none", "brand-2", "primary", -0.5) },
  { seed: "Logisticien", role: "Livraisons", design: d("drone", "visor", "antenna", "brand-2", "brand-3", -0.9) },
  { seed: "Vigilant", role: "Modération", design: d("cube", "round", "none", "brand-3", "primary", -0.1) },
  { seed: "Sika", role: "Paiements", design: d("orb", "pill", "none", "ink", "brand-2", -0.2) },
  { seed: "Agenda", role: "Rendez-vous", design: d("android", "round", "antenna", "brand-3", "primary", 0.5) },
  { seed: "Gbèto", role: "Agent généraliste", design: d("orb", "almond", "headphones", "primary", "brand-3", 0.1) },
];

/** FNV-1a over the seed's UTF-16 units, then a small xorshift stream. */
function stream(seed: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let x = h >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

/** The design a seed gives: the same seed always gives the same bot. */
export function designFromSeed(seed: string): BotDesign {
  const r = stream(seed);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)]!;
  // Every body, then only the eyes and accessories that body offers.
  const kind = pick(BOT3D_KINDS);
  const eyes = pick(BOT3D_EYES_FOR[kind]);
  const accessory = pick(BOT3D_ACCESSORIES_FOR[kind]);
  const tone = pick(BOT_TONES);
  const light = pick(BOT_LIGHTS.filter((l) => l !== tone));
  const variant = Math.round((r() * 2 - 1) * 10) / 10;
  return { kind, eyes, accessory, tone, light, variant };
}
