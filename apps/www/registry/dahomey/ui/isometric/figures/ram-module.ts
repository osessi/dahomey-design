import type { Figure, Part } from "../types";

// A memory stick standing in its slot; two latches hold it at the ends.
const chips = [5, 21, 37, 53];

const figure: Figure = {
  slug: "ram-module",
  title: "Barrette de mémoire",
  description: "Une barrette de mémoire vive dans son connecteur : elle sort de la fente, les loquets s'écartent.",
  category: "donnees",
  tags: ["mémoire", "ram", "barrette", "cache", "matériel", "carte mère"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -10, -3], size: [34, 90, 3], r: 3 },
    { kind: "box", at: [-1, -3, 0], size: [6, 76, 5], r: 1.5 },
    { kind: "box", at: [-1, -8, 0], size: [6, 4, 9], r: 1, group: "l0" },
    { kind: "box", at: [1.2, 0, 3], size: [1.6, 70, 22], r: 1, inset: 0.4, group: "stick", tone: "accent" },
    ...chips.map((y): Part => ({ kind: "box", at: [2.8, y, 9], size: [1.4, 12, 11], r: 0.8, inset: 0.4, group: "stick" })),
    { kind: "line", points: [[2.8, 2, 5.5], [2.8, 68, 5.5]], group: "stick" },
    { kind: "box", at: [-1, 74, 0], size: [6, 4, 9], r: 1, group: "l1" },
  ],
  groups: { stick: { move: [0, 0, 14] }, l0: { move: [0, -4, 0] }, l1: { move: [0, 4, 0] } },
  mark: "stick",
  spread: 0.6,
};

export default figure;
