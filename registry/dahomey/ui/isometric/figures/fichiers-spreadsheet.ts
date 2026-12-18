import type { Figure, Part } from "../types";

const cols = [14, 26, 38, 50];
const rows = [10, 18, 26, 34, 42];
const cells: [number, number, number][] = [
  [26, 18, 6],
  [26, 34, 4],
  [38, 26, 10],
];

const figure: Figure = {
  slug: "fichiers-spreadsheet",
  title: "Tableur",
  description: "Une feuille de tableur quadrillée : la cellule sous le pointeur monte de la grille.",
  category: "fichiers",
  tags: ["tableur", "feuille de calcul", "excel", "cellule", "tableau", "données"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [64, 50, 2], r: 2 },
    { kind: "panel", face: "z", at: 2, rect: [2, 2, 62, 10], r: 1, plate: true },
    { kind: "panel", face: "z", at: 2, rect: [2, 2, 14, 48], r: 1, plate: true },
    ...cols.map((x): Part => ({ kind: "line", points: [[x, 2, 2], [x, 48, 2]] })),
    ...rows.map((y): Part => ({ kind: "line", points: [[2, y, 2], [62, y, 2]] })),
    ...cells.map(([x, y, h], i): Part => ({ kind: "box", at: [x + 0.8, y + 0.8, 2], size: [10.4, 6.4, h], r: 1, inset: 0.5, group: `c${i}`, tone: i === 2 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(cells.map((_, i) => [`c${i}`, { move: [0, 0, 8] }])),
  mark: "c2",
};

export default figure;
