import type { Figure, Part } from "../types";

// Each bar's segments, bottom to top.
const bars = [
  [8, 6, 4],
  [10, 8, 6],
  [12, 7, 9],
  [14, 10, 8],
];

const figure: Figure = {
  slug: "graphiques-stacked-bars",
  title: "Barres empilées",
  description: "Un histogramme à barres empilées en trois séries : la barre sous le pointeur monte d'un bloc.",
  category: "graphiques",
  tags: ["barres empilées", "histogramme", "séries", "comparaison", "répartition", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, -3], size: [64, 30, 3], r: 3 },
    ...bars.flatMap((segs, k): Part[] => {
      let z = 0;
      return segs.map((h, s): Part => {
        const part: Part = { kind: "box", at: [6 + k * 14, 8, z], size: [10, 14, h - 0.8], r: 1.2, inset: 0.6, group: `b${k}`, tone: s === 1 ? "accent" : "base" };
        z += h;
        return part;
      });
    }),
  ],
  groups: Object.fromEntries(bars.map((_, k) => [`b${k}`, { move: [0, 0, 8] }])),
  mark: "b3",
};

export default figure;
