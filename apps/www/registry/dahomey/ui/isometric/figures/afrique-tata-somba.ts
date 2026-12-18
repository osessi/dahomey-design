import type { Figure, Part } from "../types";

/** A corner tower of the fortress house: round, flat-topped, earth. */
const tower = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 10, top: 9, h: 26, inset: 0.8 });

/** A granary on the terrace: a small round tower with a pointed thatch cap. */
const granary = (x: number, y: number, g: string, accent = false): Part[] => [
  { kind: "cyl", at: [x, y, 20], radius: 6.5, top: 6, h: 12, inset: 0.6 },
  { kind: "cyl", at: [x, y, 31], radius: 9, top: 0.5, h: 12, inset: 0.4, group: g, tone: accent ? "accent" : "base" },
  { kind: "line", points: [[x, y, 43], [x, y, 47]], strong: true, group: g },
];

const beam = (x: number, y: number, z: number): Part => ({ kind: "line", points: [[x, y, z], [x + 5, y, z]], strong: true });

const figure: Figure = {
  slug: "afrique-tata-somba",
  title: "Tata somba",
  description: "Une tata somba de l'Atacora : tours de terre reliées par un mur, greniers sur la terrasse. Le chapeau de chaume se lève.",
  category: "afrique",
  tags: ["tata somba", "takienta", "atacora", "bétammaribé", "koutammakou", "grenier", "bénin"],
  pro: false,
  parts: [
    { kind: "cyl", at: [20, 20, -2], radius: 50, h: 2 },
    tower(0, 0),
    tower(40, 0),
    tower(0, 40),
    { kind: "box", at: [0, 0, 0], size: [40, 40, 20], r: 2 },
    { kind: "box", at: [-1, -1, 20], size: [42, 42, 2], r: 2 },
    ...granary(12, 12, "g0"),
    ...granary(28, 14, "g1", true),
    ...granary(13, 28, "g2"),
    tower(40, 40),
    { kind: "panel", face: "x", at: 40, rect: [14, 0, 24, 13], r: 5, plate: true, strong: true },
    beam(40, 8, 17),
    beam(40, 30, 17),
    { kind: "line", points: [[16, 40, 17], [16, 45, 17]], strong: true },
    { kind: "line", points: [[28, 40, 17], [28, 45, 17]], strong: true },
  ],
  groups: { g0: { move: [0, 0, 8] }, g1: { move: [0, 0, 8] }, g2: { move: [0, 0, 8] } },
  mark: "g1",
};

export default figure;
