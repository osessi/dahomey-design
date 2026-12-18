import type { Figure, Part } from "../types";

const heights = [14, 24, 18, 34, 28];

const figure: Figure = {
  slug: "bar-chart",
  title: "Histogramme",
  description: "Un histogramme en volume : la barre sous le pointeur s'élève au-dessus des autres.",
  category: "graphiques",
  tags: ["graphique", "histogramme", "barres", "statistiques", "tableau de bord", "kpi", "analyse"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [66, 40, 3], r: 3 },
    { kind: "line", points: [[4, 34, 3], [62, 34, 3]] },
    ...heights.map((h, k): Part => ({ kind: "box", at: [5 + k * 12, 12, 3], size: [8, 16, h], r: 1.5, group: `b${k}`, tone: k === 3 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(heights.map((_, k) => [`b${k}`, { move: [0, 0, 8] }])),
  mark: "b3",
};

export default figure;
