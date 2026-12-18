import type { Figure, Part } from "../types";

// Points as [x, y, height, radius].
const points: [number, number, number, number][] = [
  [10, 10, 30, 3.5],
  [34, 8, 18, 3],
  [16, 32, 22, 3],
  [44, 26, 34, 4.5],
  [28, 44, 12, 3],
  [50, 48, 26, 3.5],
];

const figure: Figure = {
  slug: "graphiques-scatter-3d",
  title: "Nuage de points 3D",
  description: "Un nuage de points en trois dimensions : la sphère sous le pointeur monte, sa tige s'allonge.",
  category: "graphiques",
  tags: ["nuage de points", "dispersion", "corrélation", "3d", "données", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [0, -3, 0], size: [62, 3, 44], r: 1 },
    { kind: "box", at: [-3, -3, 0], size: [3, 65, 44], r: 1 },
    ...[12, 24, 36].map((z): Part => ({ kind: "line", points: [[60, 0, z], [0, 0, z], [0, 60, z]] })),
    { kind: "box", at: [0, 0, -3], size: [62, 62, 3], r: 2 },
    ...[15, 30, 45].flatMap((v): Part[] => [
      { kind: "line", points: [[v, 1, 0], [v, 60, 0]] },
      { kind: "line", points: [[1, v, 0], [60, v, 0]] },
    ]),
    ...points.flatMap(([x, y, h, r], i): Part[] => [
      { kind: "dots", points: [[x, y, 0]], level: "off", size: 1.4 },
      { kind: "line", points: [[x, y, 0], [x, y, h]], ends: [null, `p${i}`] },
      { kind: "sphere", at: [x, y, h], radius: r, group: `p${i}`, tone: i === 3 ? "accent" : "base" },
    ]),
  ],
  groups: Object.fromEntries(points.map((_, i) => [`p${i}`, { move: [0, 0, 10] }])),
  mark: "p3",
};

export default figure;
