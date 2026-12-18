import type { Figure, Part } from "../types";

// The three-stone hearth: three stones in a triangle, firewood pushed in between, the pot on top.
const stone = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 5.4, top: 3.4, h: 10, rings: [[4, 5.8]], inset: 0.5 });

const figure: Figure = {
  slug: "afrique-hearth",
  title: "Foyer à trois pierres",
  description: "Le foyer à trois pierres et sa marmite, bois glissé entre les pierres : le couvercle se soulève, les flammes montent.",
  category: "afrique",
  tags: ["foyer", "trois pierres", "marmite", "cuisine", "bois de chauffe", "feu", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 34, h: 2 },
    stone(-10, -6),
    { kind: "cyl", axis: "y", at: [2, -32, 2.4], radius: 2.4, h: 24, inset: 0.3 },
    { kind: "cyl", axis: "x", at: [-30, 3, 2.4], radius: 2.4, h: 22, inset: 0.3 },
    { kind: "cyl", at: [0, 0, 2], radius: 8, top: 0.3, h: 12, rings: [[4, 7]], inset: 0.3, group: "flame", tone: "accent" },
    stone(10, -4),
    stone(-2, 11),
    { kind: "cyl", at: [0, 0, 9], radius: 11, top: 14, h: 14, rings: [[6, 15]], inset: 1, group: "pot" },
    { kind: "cyl", at: [0, 0, 23], radius: 13, top: 4, h: 4, inset: 0.6, group: "lid" },
    { kind: "cyl", at: [0, 0, 27], radius: 2, h: 2, inset: 0.3, group: "lid" },
  ],
  groups: { lid: { move: [0, 0, 6] }, flame: { move: [0, 0, 3] }, pot: { move: [0, 0, 0.5] } },
  mark: "lid",
};

export default figure;
