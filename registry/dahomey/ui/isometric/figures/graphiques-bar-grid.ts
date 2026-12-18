import type { Figure, Part } from "../types";

// Heights by row (along y) and column (along x).
const grid = [
  [12, 18, 14, 22],
  [16, 24, 20, 30],
  [10, 14, 26, 18],
];

const figure: Figure = {
  slug: "graphiques-bar-grid",
  title: "Barres en trois dimensions",
  description: "Une grille de colonnes en trois dimensions : la rangée sous le pointeur s'élève, les autres suivent.",
  category: "graphiques",
  tags: ["3d", "barres", "matrice", "comparaison", "volume", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -4, -3], size: [58, 44, 3], r: 3 },
    ...grid.flatMap((row, j) => row.map((h, i) => ({ h, i, j }))).sort((a, b) => a.i + a.j - (b.i + b.j)).map(({ h, i, j }): Part => ({ kind: "box", at: [i * 13, j * 12, 0], size: [9, 8, h], r: 1.2, group: `r${j}`, tone: j === 1 ? "accent" : "base" })),
  ],
  groups: { r0: { move: [0, 0, 8] }, r1: { move: [0, 0, 8] }, r2: { move: [0, 0, 8] } },
  mark: "r1",
  spread: 0.35,
};

export default figure;
