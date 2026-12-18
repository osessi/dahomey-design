import type { Figure, Part } from "../types";

const L = 50;
const W = 18;
const H = 18;

const figure: Figure = {
  slug: "logistique-container-open",
  title: "Conteneur ouvert",
  description: "Un conteneur aux portes grandes ouvertes : les cartons sortent un à un sous le pointeur.",
  category: "logistique",
  tags: ["conteneur", "dépotage", "déchargement", "cartons", "port", "import"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [L, W, H], r: 0.8, inset: 0.8 },
    ...Array.from({ length: 11 }, (_, k): Part => ({ kind: "line", points: [[4 + k * 4.3, W, 1.5], [4 + k * 4.3, W, H - 1.5]] })),
    { kind: "panel", face: "x", at: L, rect: [1, 1, W - 1, H - 1], r: 0.6, plate: true },
    { kind: "box", at: [L - 6, 1.5, 1], size: [6, 7, 7], r: 0.6 },
    { kind: "box", at: [L - 6, 9, 1], size: [6, 8, 9], r: 0.6 },
    { kind: "box", at: [L, -1.2, 0.5], size: [9, 1.2, H - 1], r: 0.4, inset: 0.3 },
    { kind: "box", at: [L + 3, 1, 0], size: [9, 8, 7], r: 0.8, group: "a" },
    { kind: "box", at: [L + 2, 9.5, 0], size: [10, 8, 10], r: 0.8, group: "b", tone: "accent" },
    { kind: "box", at: [L + 4, 2, 7], size: [7, 6, 5], r: 0.8, group: "c" },
    { kind: "box", at: [L + 16, 6, 0], size: [10, 10, 8], r: 0.8, group: "d" },
    { kind: "box", at: [L, W, 0.5], size: [9, 1.2, H - 1], r: 0.4, inset: 0.3 },
    { kind: "line", points: [[L + 3, W + 1.2, 3], [L + 3, W + 1.2, H - 3]] },
    { kind: "line", points: [[L + 6, W + 1.2, 3], [L + 6, W + 1.2, H - 3]] },
  ],
  groups: { a: { move: [8, 0, 0] }, b: { move: [9, 0, 0] }, c: { move: [0, 0, 7] }, d: { move: [7, 0, 0] } },
  mark: "b",
  spread: 0.3,
};

export default figure;
