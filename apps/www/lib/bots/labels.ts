import type { Bot3DAccessory, Bot3DEyes, Bot3DKind, Bot3DState } from "@/registry/dahomey/ui/bot-3d/motion";
import type { BotTone } from "./curated";

export const KIND_LABELS: Record<Bot3DKind, string> = {
  orb: "Orbe",
  cube: "Cube à écran",
  drone: "Drone à visière",
  blob: "Blob",
  android: "Androïde",
  capsule: "Capsule à cou",
  monitor: "Moniteur rétro",
  kinetic: "Sphère à plaques",
};
export const EYES_LABELS: Record<Bot3DEyes, string> = {
  almond: "Amandes d'Ifa",
  round: "Ronds",
  pill: "Pilules",
  visor: "Visière",
  dot: "Points",
  pixel: "Pixels",
  lens: "Objectif",
};
export const ACCESSORY_LABELS: Record<Bot3DAccessory, string> = { none: "Aucun", antenna: "Antenne", headphones: "Casque" };
export const TONE_LABELS: Record<BotTone, string> = { primary: "Primaire", "brand-2": "Couleur 2", "brand-3": "Couleur 3", ink: "Encre" };

export const STATE_LABELS: Record<Bot3DState, string> = {
  idle: "Repos",
  listening: "Écoute",
  thinking: "Réflexion",
  speaking: "Parole",
};

/** Words added to a bot's accessible name for each state. */
export const STATE_SPOKEN: Record<Bot3DState, string> = { idle: "", thinking: "réfléchit", speaking: "parle", listening: "écoute" };

/** 8100000 → « 8 100 000 », the same on the server and in every browser. */
export const formatCount = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
