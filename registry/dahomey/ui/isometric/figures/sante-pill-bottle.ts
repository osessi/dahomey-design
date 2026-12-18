import type { Figure, Part } from "../types";

// Capsules lying on the tray: [x, y, accent].
const caps: [number, number, boolean][] = [
  [20, 2, true],
  [26, -10, false],
  [12, 14, false],
];

const capsule = (x: number, y: number, g: string, accent: boolean): Part[] => [
  { kind: "cyl", axis: "x", at: [x - 5, y, 2.6], radius: 2.6, h: 5, inset: 0.4, group: g, tone: accent ? "accent" : "base" },
  { kind: "cyl", axis: "x", at: [x, y, 2.6], radius: 2.6, h: 5, inset: 0.4, group: g },
];

const figure: Figure = {
  slug: "sante-pill-bottle",
  title: "Flacon de gélules",
  description: "Un flacon de pharmacie et ses gélules sur le plateau : le bouchon se dévisse, la gélule sous le pointeur saute.",
  category: "sante",
  tags: ["médicament", "gélule", "pharmacie", "flacon", "traitement", "santé", "ordonnance"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -24, -2], size: [60, 50, 2], r: 4 },
    { kind: "cyl", at: [-6, -4, 0], radius: 13, h: 34, inset: 1.4 },
    { kind: "panel", face: "x", at: 7, rect: [-10, 8, 2, 24], r: 1, plate: true },
    { kind: "line", points: [[7.1, -7, 18], [7.1, -1, 18]] },
    { kind: "line", points: [[7.1, -7, 14], [7.1, 0, 14]] },
    { kind: "cyl", at: [-6, -4, 34], radius: 11, h: 3, inset: 0.6 },
    { kind: "cyl", at: [-6, -4, 37], radius: 14, h: 10, inset: 1.2, group: "cap", tone: "accent" },
    ...caps.flatMap(([x, y, a], i) => capsule(x, y, `p${i}`, a)),
  ],
  groups: { cap: { move: [0, 0, 9] }, p0: { move: [0, 0, 6] }, p1: { move: [0, 0, 6] }, p2: { move: [0, 0, 6] } },
  mark: "cap",
};

export default figure;
