import type { Figure, Part } from "../types";

const wheel = (x: number): Part[] => [
  { kind: "cyl", axis: "y", at: [x, 18, 6], radius: 6, h: 3, inset: 1 },
  { kind: "cyl", axis: "y", at: [x, 21, 6], radius: 2.4, h: 0.6, inset: 0.3 },
];

// A bush taxi: an estate car, its roof rack loaded with bundles, a suitcase, a basin and a jerrycan.
const figure: Figure = {
  slug: "afrique-taxi-brousse",
  title: "Taxi-brousse",
  description: "Un taxi-brousse, break chargé jusqu'au toit de ballots, valise et bassine : le bagage sous le pointeur se soulève.",
  category: "afrique",
  tags: ["taxi-brousse", "voyage", "galerie", "bagages", "route", "transport", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -10, -2], size: [96, 42, 2], r: 3 },
    ...[0, 18, 36, 54].map((x): Part => ({ kind: "line", points: [[x, 28, 0], [x + 9, 28, 0]] })),
    { kind: "box", at: [0, 0, 4], size: [70, 20, 12], r: 3, tone: "accent" },
    { kind: "taper", at: [2, 1, 16], size: [52, 18, 11], top: [44, 16], r: 2 },
    ...[6, 20, 34].map((x): Part => ({ kind: "panel", face: "y", at: 19, rect: [x, 17, x + 11, 25], r: 1, plate: true })),
    { kind: "panel", face: "x", at: 70, rect: [3, 9, 17, 13], r: 1, plate: true },
    { kind: "box", at: [70, 2, 5], size: [2, 16, 3], r: 1, inset: 0.3 },
    ...wheel(14),
    ...wheel(56),
    ...[4, 52].map((x): Part => ({ kind: "box", at: [x, 2, 27], size: [2, 16, 2], r: 0.6, inset: 0.2 })),
    { kind: "line", points: [[4, 2, 29], [54, 2, 29]], strong: true },
    { kind: "box", at: [6, 3, 29], size: [16, 14, 8], r: 3, group: "bundle" },
    { kind: "line", points: [[14, 3, 29], [14, 17, 29], [14, 17, 37]], group: "bundle" },
    { kind: "box", at: [24, 4, 29], size: [12, 12, 10], r: 1.5, group: "case" },
    { kind: "box", at: [28, 8, 39], size: [4, 4, 1.6], r: 0.6, inset: 0.2, group: "case" },
    { kind: "cyl", at: [44, 10, 29], radius: 7, top: 9, h: 5, inset: 0.6, group: "basin" },
    { kind: "line", points: [[4, 18, 29], [54, 18, 29]], strong: true },
  ],
  groups: { case: { move: [0, 0, 6] }, bundle: { move: [0, 0, 6] }, basin: { move: [0, 0, 6] } },
  mark: "case",
};

export default figure;
