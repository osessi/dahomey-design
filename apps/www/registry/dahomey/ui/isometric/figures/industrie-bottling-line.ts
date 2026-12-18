import type { Figure, Part } from "../types";

const bottle = (x: number, group: string): Part[] => [
  { kind: "cyl", at: [x, 7, 13], radius: 3.6, h: 12, inset: 0.8, group },
  { kind: "cyl", at: [x, 7, 25], radius: 3.6, top: 1.4, h: 4, inset: 0.4, group },
  { kind: "cyl", at: [x, 7, 29], radius: 1.4, h: 3, inset: 0.3, group },
  { kind: "cyl", at: [x, 7, 32], radius: 1.7, h: 1.5, inset: 0.3, group },
];
const leg = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 0], size: [2.5, 2.5, 10], r: 0.8, inset: 0.4 });

const figure: Figure = {
  slug: "industrie-bottling-line",
  title: "Ligne d'embouteillage",
  description: "Une ligne d'embouteillage : la tête de remplissage descend sur les bouteilles, qui avancent sur le tapis.",
  category: "industrie",
  tags: ["embouteillage", "bouteille", "boisson", "agroalimentaire", "chaîne", "production", "remplissage"],
  pro: false,
  parts: [
    leg(2, 1),
    leg(82, 1),
    { kind: "box", at: [38, -6, 0], size: [3, 3, 52], r: 1, inset: 0.4 },
    { kind: "box", at: [0, 0, 10], size: [86, 14, 3], r: 1.5 },
    ...[16, 32, 48, 64].map((x): Part => ({ kind: "line", points: [[x, 1.5, 13], [x, 12.5, 13]] })),
    leg(2, 10.5),
    ...bottle(8, "a"),
    ...bottle(22, "b"),
    ...bottle(44, "c"),
    ...bottle(58, "d"),
    ...bottle(72, "e"),
    { kind: "box", at: [36, -6, 48], size: [26, 26, 6], r: 1.5, group: "filler" },
    ...[44, 50, 56].map((x): Part => ({ kind: "cyl", at: [x, 7, 38], radius: 1.2, h: 10, inset: 0.3, group: "filler" })),
    { kind: "box", at: [42, 1, 40], size: [16, 12, 6], r: 1.5, group: "filler", tone: "accent" },
    leg(82, 10.5),
    { kind: "box", at: [38, 17, 0], size: [3, 3, 52], r: 1, inset: 0.4 },
  ],
  groups: {
    filler: { move: [0, 0, -5] },
    a: { move: [8, 0, 0] },
    b: { move: [8, 0, 0] },
    c: { move: [0, 0, 5] },
    d: { move: [8, 0, 0] },
    e: { move: [8, 0, 0] },
  },
  mark: "filler",
  spread: 0.4,
};

export default figure;
