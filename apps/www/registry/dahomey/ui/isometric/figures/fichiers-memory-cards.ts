import type { Figure, Part } from "../types";

/** A memory card lying flat: a rectangle with one corner cut, gold-free contacts on the near end. */
function card(x: number, y: number, z: number, g: string, tone: "base" | "accent"): Part[] {
  return [
    { kind: "slab", points: [[x, y], [x + 32, y], [x + 32, y + 24], [x + 6, y + 24], [x, y + 18]], z, h: 2, r: 1.2, group: g, tone },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "panel", face: "z", at: z + 2, rect: [x + 26, y + 3 + k * 4, x + 30, y + 5.6 + k * 4], r: 0.4, group: g })),
    { kind: "panel", face: "z", at: z + 2, rect: [x + 5, y + 4, x + 20, y + 16], r: 1.5, plate: true, group: g },
  ];
}

const figure: Figure = {
  slug: "fichiers-memory-cards",
  title: "Cartes mémoire",
  description: "Trois cartes mémoire en escalier : la carte sous le pointeur se soulève de la pile.",
  category: "fichiers",
  tags: ["carte mémoire", "carte sd", "stockage", "photo", "transfert", "support"],
  pro: false,
  parts: [...card(0, 0, 0, "c0", "base"), ...card(8, 14, 4, "c1", "accent"), ...card(16, 28, 8, "c2", "base")],
  groups: { c0: { move: [0, 0, 8] }, c1: { move: [0, 0, 8] }, c2: { move: [0, 0, 8] } },
  mark: "c1",
  spread: 0.2,
};

export default figure;
