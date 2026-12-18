import type { OrbState } from "@/registry/dahomey/ui/orb/look";

/** A request the hero's Ifa scene acts out, and the registry item it suggests. */
export type IfaExchange = { question: string; item: string; kind: string };

/** Every suggested item exists in the registry (checked by ifa-script.test.ts). */
export const IFA_EXCHANGES: IfaExchange[] = [
  { question: "un chargement élégant", item: "fa-loader", kind: "Signature" },
  { question: "des avatars pour mon équipe", item: "avatar-du", kind: "Signature" },
  { question: "une fenêtre de confirmation", item: "dialog", kind: "Composant" },
  { question: "des notifications discrètes", item: "toast", kind: "Composant" },
  { question: "un raccourci clavier visible", item: "kbd", kind: "Composant" },
];

export type IfaPhase = "listening" | "consulting" | "speaking";

/** Orb state shown for each phase of the scene. */
export const PHASE_ORB_STATE: Record<IfaPhase, OrbState> = {
  listening: "listening",
  consulting: "consulting",
  speaking: "speaking",
};

/** Share of the ring lit in each phase, out of 100. */
export const PHASE_ARC: Record<IfaPhase, number> = { listening: 8, consulting: 46, speaking: 100 };

/** How long each phase lasts once the question is typed, in milliseconds. */
export const PHASE_MS = { typeChar: 42, afterTyping: 350, consulting: 1600, speaking: 3200 } as const;
