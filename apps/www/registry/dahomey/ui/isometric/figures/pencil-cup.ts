import type { Figure, Part } from "../types";

// Pencils in the cup: [x, y, length].
const pencils: [number, number, number][] = [
  [-4, -3, 40],
  [3, -4, 35],
  [-1, 3, 37],
  [5, 3, 31],
];

const figure: Figure = {
  slug: "pencil-cup",
  title: "Pot à crayons",
  description: "Un pot à crayons à côté d'un carnet : le crayon sous le pointeur sort du pot.",
  category: "bureau",
  tags: ["crayon", "pot", "bureau", "fournitures", "dessin", "écriture", "carnet"],
  pro: false,
  parts: [
    { kind: "box", at: [10, -34, 0], size: [36, 26, 3], r: 2 },
    { kind: "line", points: [[16, -30, 3], [40, -30, 3]] },
    { kind: "line", points: [[16, -24, 3], [40, -24, 3]] },
    { kind: "line", points: [[16, -18, 3], [32, -18, 3]] },
    ...pencils.flatMap(([x, y, len], i): Part[] => [
      { kind: "cyl", at: [x, y, 2], radius: 1.6, h: len, inset: 0.3, group: `p${i}`, tone: i === 1 ? "accent" : "base" },
      { kind: "cyl", at: [x, y, 2 + len], radius: 1.6, top: 0.15, h: 4, inset: 0.2, group: `p${i}`, tone: i === 1 ? "accent" : "base" },
    ]),
    { kind: "cyl", at: [0, 0, 0], radius: 11, h: 22, inset: 1.2 },
  ],
  groups: Object.fromEntries(pencils.map((_, i) => [`p${i}`, { move: [0, 0, 9] }])),
  mark: "p1",
};

export default figure;
