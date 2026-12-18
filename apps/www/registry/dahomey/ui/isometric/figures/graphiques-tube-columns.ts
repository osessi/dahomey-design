import type { Figure, Part } from "../types";

const heights = [12, 20, 16, 28, 36];
const X = (k: number) => 6 + k * 13;

const figure: Figure = {
  slug: "graphiques-tube-columns",
  title: "Colonnes cylindriques",
  description: "Des colonnes cylindriques reliées par leur tendance : la colonne sous le pointeur monte, la ligne suit.",
  category: "graphiques",
  tags: ["colonnes", "cylindres", "tendance", "comparaison", "ventes", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-2, 0, -3], size: [66, 22, 3], r: 3 },
    ...heights.map((h, k): Part => ({ kind: "cyl", at: [X(k), 11, 0], radius: 4.6, h, group: `c${k}`, tone: k === 4 ? "accent" : "base" })),
    ...heights.slice(1).map((h, k): Part => ({ kind: "line", points: [[X(k), 11, heights[k] + 5], [X(k + 1), 11, h + 5]], strong: true, ends: [`c${k}`, `c${k + 1}`] })),
    ...heights.map((h, k): Part => ({ kind: "sphere", at: [X(k), 11, h + 5], radius: 1.6, group: `c${k}` })),
  ],
  groups: Object.fromEntries(heights.map((_, k) => [`c${k}`, { move: [0, 0, 8] }])),
  mark: "c4",
};

export default figure;
