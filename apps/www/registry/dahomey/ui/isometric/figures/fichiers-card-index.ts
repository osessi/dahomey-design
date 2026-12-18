import type { Figure, Part } from "../types";

const cards = [8, 16, 24, 32, 40, 48, 56];
const lifted = [1, 2, 3, 4, 5];

const figure: Figure = {
  slug: "fichiers-card-index",
  title: "Fichier à fiches",
  description: "Un tiroir de fiches bristol : la fiche sous le pointeur se lève de son rang.",
  category: "fichiers",
  tags: ["fiches", "fichier", "index", "bibliothèque", "catalogue", "classement"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [70, 32, 4], r: 2 },
    { kind: "box", at: [0, 0, 4], size: [3, 32, 18], r: 1.2 },
    { kind: "box", at: [0, 0, 4], size: [70, 2.5, 18], r: 1 },
    ...cards.flatMap((x, i): Part[] => {
      const g = lifted.includes(i) ? `c${i}` : undefined;
      const tone = i === 3 ? "accent" : "base";
      const h = 22 + (i % 2) * 2;
      return [
        { kind: "box", at: [x, 3.5, 4], size: [1.2, 25, h], r: 0.5, inset: 0.3, group: g, tone },
        { kind: "box", at: [x, 6 + (i % 3) * 7, 4 + h], size: [1.2, 6, 3], r: 0.5, inset: 0.2, group: g, tone },
      ];
    }),
    { kind: "box", at: [0, 29.5, 4], size: [70, 2.5, 18], r: 1 },
    { kind: "box", at: [64, 0, 4], size: [6, 32, 18], r: 1.5 },
    { kind: "panel", face: "x", at: 70, rect: [10, 9, 22, 13], r: 2, strong: true },
  ],
  groups: Object.fromEntries(lifted.map((i) => [`c${i}`, { move: [0, 0, 12] }])),
  mark: "c3",
};

export default figure;
