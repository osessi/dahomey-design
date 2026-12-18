import type { Figure, Part } from "../types";

// Intensity 0–4 by row (y) and column (x).
const cells = [
  [1, 2, 1, 0, 1, 2],
  [2, 3, 2, 1, 2, 3],
  [1, 4, 3, 2, 1, 2],
  [0, 2, 1, 1, 0, 1],
];

const figure: Figure = {
  slug: "graphiques-heatmap",
  title: "Carte de chaleur",
  description: "Une carte de chaleur en relief : la rangée sous le pointeur se soulève, la case la plus chaude en tête.",
  category: "graphiques",
  tags: ["carte de chaleur", "heatmap", "intensité", "matrice", "activité", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, -3, -3], size: [69, 47, 3], r: 3 },
    ...cells.flatMap((row, j) =>
      row.map((v, i): Part => ({ kind: "box", at: [i * 11, j * 11, 0], size: [9, 9, 1 + v * 2.5], r: 1.2, inset: 0.6, group: `r${j}`, tone: v === 4 ? "accent" : "base" })),
    ),
  ],
  groups: { r0: { move: [0, 0, 6] }, r1: { move: [0, 0, 6] }, r2: { move: [0, 0, 6] }, r3: { move: [0, 0, 6] } },
  mark: "r2",
  spread: 0.2,
};

export default figure;
