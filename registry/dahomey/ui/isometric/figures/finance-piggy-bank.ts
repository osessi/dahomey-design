import type { Figure, Part } from "../types";

// A round piggy bank, snout toward +x; a coin hovers over the slot on its back.
const figure: Figure = {
  slug: "finance-piggy-bank",
  title: "Tirelire",
  description: "Une tirelire cochon et sa fente : la pièce descend dans la fente, la pile de pièces à côté se soulève.",
  category: "finance",
  tags: ["tirelire", "épargne", "économies", "cochon", "pièce", "enfant"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -3], size: [86, 76, 3], r: 5 },
    ...[0, 1, 2].map((i): Part => ({ kind: "cyl", at: [34, -18, i * 2.8], radius: 6.5, h: 2.5, inset: 0.8 })),
    { kind: "cyl", at: [34, -18, 8.4], radius: 6.5, h: 2.5, inset: 0.8, group: "stack" },
    { kind: "cyl", at: [-10, -8, 0], radius: 3.6, h: 8 },
    { kind: "line", points: [[-21, 0, 24], [-25, -3, 27], [-27, 2, 29], [-24, 4, 25]], strong: true },
    { kind: "cyl", at: [10, -8, 0], radius: 3.6, h: 8 },
    { kind: "cyl", at: [-10, 8, 0], radius: 3.6, h: 8 },
    { kind: "sphere", at: [0, 0, 24], radius: 21 },
    { kind: "panel", face: "z", at: 43.4, rect: [-6, -1.2, 6, 1.2], r: 1.2, strong: true },
    { kind: "taper", at: [8, -14, 38], size: [8, 7, 9], top: [2, 2], r: 1 },
    { kind: "taper", at: [8, 6, 38], size: [8, 7, 9], top: [2, 2], r: 1 },
    { kind: "cyl", axis: "x", at: [18, 0, 24], radius: 7.5, h: 4, inset: 1 },
    { kind: "dots", points: [[22, -2.6, 24], [22, 2.6, 24]], size: 1.4 },
    { kind: "dots", points: [[14, 11, 31]], size: 1.4 },
    { kind: "cyl", at: [10, 8, 0], radius: 3.6, h: 8 },
    { kind: "cyl", axis: "y", at: [0, -1, 54], radius: 7, h: 2.2, inset: 1, group: "coin", tone: "accent" },
  ],
  groups: { coin: { move: [0, 0, -9] }, stack: { move: [0, 0, 8] } },
  mark: "coin",
};

export default figure;
