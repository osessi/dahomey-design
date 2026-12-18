import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "pallet",
  title: "Palette de cartons",
  description: "Une palette chargée de cartons : le carton sous le pointeur se soulève de la pile.",
  category: "logistique",
  tags: ["palette", "cartons", "entrepôt", "stock", "stockage", "manutention", "inventaire"],
  pro: false,
  parts: [
    ...[0, 21, 42].map((y): Part => ({ kind: "box", at: [0, y, 0], size: [50, 6, 4], r: 0.8, inset: 0.5 })),
    ...[0, 10.5, 21, 31.5, 42].map((x): Part => ({ kind: "box", at: [x, 0, 4], size: [8, 48, 1.6], r: 0.6, inset: 0.4 })),
    { kind: "box", at: [2, 2, 5.6], size: [22, 21, 16], r: 1, group: "a" },
    { kind: "box", at: [26, 2, 5.6], size: [22, 21, 16], r: 1, group: "b" },
    { kind: "box", at: [2, 25, 5.6], size: [22, 21, 16], r: 1, group: "c" },
    { kind: "box", at: [26, 25, 5.6], size: [22, 21, 16], r: 1, group: "d", tone: "accent" },
    { kind: "box", at: [8, 8, 21.6], size: [26, 30, 14], r: 1, group: "e" },
    { kind: "line", points: [[21, 8, 35.6], [21, 38, 35.6]], group: "e" },
  ],
  groups: { a: { move: [0, 0, 6] }, b: { move: [0, 0, 6] }, c: { move: [0, 0, 6] }, d: { move: [0, 0, 6] }, e: { move: [0, 0, 8] } },
  mark: "e",
};

export default figure;
