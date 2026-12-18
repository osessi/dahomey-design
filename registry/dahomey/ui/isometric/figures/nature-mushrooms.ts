import type { Figure, Part } from "../types";

/** A mushroom: a stem with a ring, under a domed cap. */
function mushroom(x: number, y: number, s: number, g: string, accent: boolean): Part[] {
  return [
    { kind: "cyl", at: [x, y, 0], radius: 2.6 * s, top: 2 * s, h: 12 * s, inset: 0.3, group: g },
    { kind: "cyl", at: [x, y, 12 * s], radius: 9 * s, top: 1.5 * s, h: 7 * s, rings: [[2 * s, 8.6 * s], [4.5 * s, 6 * s]], inset: 0.6, group: g, tone: accent ? "accent" : "base" },
    { kind: "dots", points: [[x + 4 * s, y + 3 * s, 15.5 * s], [x - 2 * s, y + 5 * s, 16 * s], [x + 1 * s, y - 1 * s, 18 * s]], level: "off", size: 1.2, group: g },
  ];
}

const figure: Figure = {
  slug: "nature-mushrooms",
  title: "Champignons",
  description: "Une famille de champignons au pied d'une souche moussue : le champignon sous le pointeur pousse.",
  category: "nature",
  tags: ["champignon", "forêt", "sous-bois", "automne", "cueillette", "nature", "mycologie"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 34, h: 2 },
    { kind: "cyl", at: [-14, -12, 0], radius: 10, top: 9, h: 14, inset: 0.8 },
    { kind: "cyl", at: [-14, -12, 14], radius: 7, h: 0.4, inset: 0.4 },
    ...mushroom(6, -10, 1.4, "m0", false),
    ...mushroom(-10, 10, 0.9, "m1", false),
    ...mushroom(10, 8, 1.1, "m2", true),
    ...mushroom(20, -4, 0.7, "m3", false),
  ],
  groups: { m2: { move: [0, 0, 6] }, m0: { move: [0, 0, 6] }, m1: { move: [0, 0, 6] }, m3: { move: [0, 0, 6] } },
  mark: "m2",
};

export default figure;
