import type { Figure, Part } from "../types";

// Bubbles sitting on the grid: [x, y, radius].
const bubbles: [number, number, number][] = [
  [12, 14, 5],
  [40, 10, 7],
  [20, 40, 8],
  [48, 36, 10],
  [32, 24, 4],
];
const order = bubbles.map((b, i) => ({ b, i })).sort((p, q) => p.b[0] + p.b[1] - (q.b[0] + q.b[1]));

const figure: Figure = {
  slug: "graphiques-bubble-chart",
  title: "Graphique à bulles",
  description: "Des bulles de tailles diverses sur leur grille : la bulle sous le pointeur s'envole.",
  category: "graphiques",
  tags: ["bulles", "taille", "comparaison", "portefeuille", "marché", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, -3], size: [62, 56, 3], r: 3 },
    ...[14, 28, 42].map((x): Part => ({ kind: "line", points: [[x, 2, 0], [x, 54, 0]] })),
    ...[14, 28, 42].map((y): Part => ({ kind: "line", points: [[2, y, 0], [60, y, 0]] })),
    ...order.flatMap(({ b: [x, y, r], i }): Part[] => [
      { kind: "cyl", at: [x, y, 0], radius: r * 0.8, h: 0.4, inset: 0.2 },
      { kind: "sphere", at: [x, y, r], radius: r, group: `b${i}`, tone: i === 3 ? "accent" : "base" },
    ]),
  ],
  groups: Object.fromEntries(bubbles.map((_, i) => [`b${i}`, { move: [0, 0, 10] }])),
  mark: "b3",
};

export default figure;
