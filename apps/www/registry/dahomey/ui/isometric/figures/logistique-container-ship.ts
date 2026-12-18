import type { Figure, Part } from "../types";

const block = (x: number, group: string, tiers: number, accent = false): Part[] =>
  Array.from({ length: tiers }, (_, t) => [1.5, 10.5].map((y): Part => ({
    kind: "box",
    at: [x, y, 13 + t * 6],
    size: [12, 8.5, 6],
    r: 0.6,
    inset: 0.6,
    group,
    ...(accent && t === tiers - 1 ? { tone: "accent" as const } : {}),
  }))).flat();

const wave = (x: number, y: number): Part => ({ kind: "line", points: [[x, y, 0], [x + 3, y - 1, 0], [x + 6, y, 0], [x + 9, y - 1, 0]] });

const figure: Figure = {
  slug: "logistique-container-ship",
  title: "Porte-conteneurs",
  description: "Un porte-conteneurs chargé à quai : les piles de conteneurs se soulèvent une à une sous le pointeur.",
  category: "logistique",
  tags: ["navire", "porte-conteneurs", "port", "fret maritime", "conteneur", "cotonou", "import"],
  pro: false,
  parts: [
    wave(-10, -6),
    wave(40, -8),
    { kind: "slab", points: [[0, 0], [70, 0], [88, 10], [70, 20], [0, 20]], z: 0, h: 13, top: 1.03, r: 2 },
    { kind: "line", points: [[2, 20, 5], [70, 20, 5], [86, 11, 5]] },
    { kind: "box", at: [1, 3, 13], size: [8, 14, 13], r: 1 },
    { kind: "box", at: [2, 0, 26], size: [6, 20, 3], r: 0.8, inset: 0.5 },
    ...[6, 10, 14].map((y): Part => ({ kind: "panel", face: "x", at: 9, rect: [y - 1.5, 21, y + 1.5, 24], r: 0.5 })),
    { kind: "cyl", at: [4, 10, 29], radius: 1.6, h: 6, inset: 0.4 },
    ...block(12, "a", 2),
    ...block(25, "b", 3, true),
    ...block(38, "c", 2),
    ...block(51, "d", 3),
    { kind: "box", at: [66, 7, 13], size: [8, 6, 3], r: 1 },
    wave(10, 28),
    wave(48, 27),
    wave(80, 24),
  ],
  groups: { a: { move: [0, 0, 9] }, b: { move: [0, 0, 10] }, c: { move: [0, 0, 9] }, d: { move: [0, 0, 10] } },
  mark: "b",
  spread: 0.2,
};

export default figure;
