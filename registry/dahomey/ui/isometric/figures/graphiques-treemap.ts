import type { Figure, Part } from "../types";

// Blocks as [x0, y0, x1, y1, height].
const blocks: [number, number, number, number, number][] = [
  [0, 0, 34, 26, 14],
  [34, 0, 60, 16, 10],
  [34, 16, 60, 26, 6],
  [0, 26, 20, 44, 8],
  [20, 26, 42, 44, 11],
  [42, 26, 60, 44, 5],
];
const order = blocks.map((b, i) => ({ b, i })).sort((p, q) => p.b[0] + p.b[2] + p.b[1] + p.b[3] - (q.b[0] + q.b[2] + q.b[1] + q.b[3]));

const figure: Figure = {
  slug: "graphiques-treemap",
  title: "Carte proportionnelle",
  description: "Une carte proportionnelle en blocs de hauteurs diverses : le bloc sous le pointeur se soulève.",
  category: "graphiques",
  tags: ["treemap", "carte proportionnelle", "répartition", "hiérarchie", "budget", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, -3, -3], size: [66, 50, 3], r: 3 },
    ...order.map(({ b: [x0, y0, x1, y1, h], i }): Part => ({ kind: "box", at: [x0 + 0.8, y0 + 0.8, 0], size: [x1 - x0 - 1.6, y1 - y0 - 1.6, h], r: 1.5, group: `b${i}`, tone: i === 4 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(blocks.map((_, i) => [`b${i}`, { move: [0, 0, 8] }])),
  mark: "b4",
};

export default figure;
