import type { Figure, Part, Vec3 } from "../types";

// A broad leafy tree: a short trunk splitting into limbs, a crown of overlapping balls, a swing below.
const crown: [Vec3, number][] = [
  [[-8, -8, 46], 14],
  [[10, -10, 44], 12],
  [[-12, 8, 42], 12],
  [[0, 0, 56], 14],
  [[12, 8, 42], 13],
  [[2, 14, 50], 11],
];

const figure: Figure = {
  slug: "nature-oak-tree",
  title: "Grand arbre et balançoire",
  description: "Un grand arbre feuillu et sa balançoire : la balançoire part en avant, le feuillage frémit.",
  category: "nature",
  tags: ["arbre", "chêne", "feuillage", "balançoire", "parc", "nature", "ombre"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 40, h: 2 },
    { kind: "cyl", at: [0, 0, 0], radius: 5, top: 3.6, h: 30, rings: [[2, 6.2]], inset: 0.6 },
    { kind: "line", points: [[0, 0, 28], [-8, -8, 40]], strong: true },
    { kind: "line", points: [[0, 0, 28], [10, -8, 38]], strong: true },
    ...crown
      .map(([p, r], i) => ({ p, r, i }))
      .sort((a, b) => a.p[0] + a.p[1] - (b.p[0] + b.p[1]))
      .map(({ p, r, i }): Part => ({ kind: "sphere", at: p, radius: r, group: "leaves", tone: i === 3 ? "accent" : "base" })),
    { kind: "line", points: [[14, 16, 36], [14, 16, 12]], ends: [null, "swing"] },
    { kind: "line", points: [[14, 26, 36], [14, 26, 12]], ends: [null, "swing"] },
    { kind: "box", at: [11, 14, 10], size: [6, 14, 1.6], r: 0.6, inset: 0.2, group: "swing" },
  ],
  groups: { swing: { move: [8, 0, 2] }, leaves: { move: [0, 0, 2] } },
  mark: "swing",
};

export default figure;
