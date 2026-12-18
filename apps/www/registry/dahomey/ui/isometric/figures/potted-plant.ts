import type { Figure, Part, Vec3 } from "../types";

// Round leaves on thin stems (a Pilea): [x, y, height].
const leaves: Vec3[] = [
  [-9, -6, 30],
  [2, -11, 38],
  [8, -2, 44],
  [-4, 6, 34],
  [10, 9, 28],
  [-11, 10, 24],
];

const figure: Figure = {
  slug: "potted-plant",
  title: "Plante en pot",
  description: "Une plante aux feuilles rondes dans un pot de terre : la feuille sous le pointeur se dresse.",
  category: "maison",
  tags: ["plante", "pot", "pilea", "décoration", "intérieur", "nature", "maison"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 11, top: 14, h: 18, inset: 1.6, tone: "accent" },
    ...leaves
      .map((p, i) => ({ p, i }))
      .sort((a, b) => a.p[0] + a.p[1] + a.p[2] * 0.2 - (b.p[0] + b.p[1] + b.p[2] * 0.2))
      .flatMap(({ p, i }): Part[] => [
        { kind: "line", points: [[p[0] * 0.2, p[1] * 0.2, 17], [p[0] * 0.6, p[1] * 0.6, p[2] - 6], [p[0], p[1], p[2]]], group: `f${i}`, strong: true },
        { kind: "cyl", at: p, radius: 6.5, h: 0.8, inset: 0.8, group: `f${i}` },
      ]),
  ],
  groups: Object.fromEntries(leaves.map((_, i) => [`f${i}`, { move: [0, 0, 4] }])),
  mark: "f2",
};

export default figure;
