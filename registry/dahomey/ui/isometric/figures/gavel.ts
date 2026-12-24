import type { Figure, Part } from "../types";

// A judge's gavel on its sound block, a stack of law books behind it.
const book = (z: number, h: number, dx: number, accent = false): Part => ({ kind: "box", at: [-8 + dx, 0, z], size: [24, 34, h], r: 1.2, inset: 0.5, group: "books", tone: accent ? "accent" : "base" });

const figure: Figure = {
  slug: "gavel",
  title: "Marteau de juge",
  description: "Un marteau de juge sur son socle et une pile de codes : le marteau se lève, les codes s'entrouvrent.",
  category: "bureau",
  tags: ["justice", "avocat", "juge", "tribunal", "droit", "cabinet", "audience"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -8, -2], size: [74, 62, 2], r: 4 },
    book(0, 6, 0),
    book(6, 5, 2, true),
    book(11, 6, -1),
    { kind: "cyl", at: [36, 30, 0], radius: 11, top: 10, h: 5, inset: 0.6 },
    { kind: "cyl", axis: "y", at: [32, 10, 14], radius: 5.5, h: 18, inset: 0.8, group: "gavel" },
    { kind: "cyl", axis: "y", at: [32, 9, 14], radius: 6.2, h: 2, inset: 0.3, group: "gavel" },
    { kind: "cyl", axis: "y", at: [32, 27, 14], radius: 6.2, h: 2, inset: 0.3, group: "gavel" },
    { kind: "cyl", axis: "x", at: [36, 19, 14], radius: 1.6, h: 26, inset: 0.3, group: "gavel", tone: "accent" },
  ],
  groups: { gavel: { move: [0, 0, 10] }, books: { move: [-4, 0, 3] } },
  mark: "gavel",
};

export default figure;
