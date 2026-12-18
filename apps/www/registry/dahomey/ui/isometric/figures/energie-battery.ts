import type { Figure, Part } from "../types";

// A battery standing up with its terminal, and its charge shown as cells filling a window.
const cells = [0, 1, 2, 3];

const figure: Figure = {
  slug: "energie-battery",
  title: "Batterie",
  description: "Une batterie et sa jauge de charge en quatre cellules : la cellule sous le pointeur s'allume, la borne se lève.",
  category: "energie",
  tags: ["batterie", "charge", "stockage", "accumulateur", "électricité", "énergie", "autonomie"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -24, -2], size: [48, 48, 2], r: 4 },
    { kind: "box", at: [-12, -12, 0], size: [24, 24, 52], r: 5 },
    { kind: "panel", face: "x", at: 12, rect: [-8, 5, 8, 47], r: 2, plate: true },
    ...cells.map((k): Part => ({ kind: "box", at: [11, -6, 7 + k * 10], size: [2, 12, 8], r: 1, inset: 0.3, group: `c${k}`, tone: k < 3 ? "accent" : "base" })),
    { kind: "cyl", at: [0, 0, 52], radius: 5, h: 4, inset: 0.5, group: "cap" },
  ],
  groups: { c2: { move: [3, 0, 0] }, c0: { move: [3, 0, 0] }, c1: { move: [3, 0, 0] }, c3: { move: [3, 0, 0] }, cap: { move: [0, 0, 5] } },
  mark: "c2",
};

export default figure;
