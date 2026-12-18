import type { Figure, Part } from "../types";

// A folded newspaper lying flat: a headline bar, a photo block, columns of text; a rolled copy beside it.
const figure: Figure = {
  slug: "communication-newspaper",
  title: "Journal",
  description: "Un journal plié, son titre, sa photo et ses colonnes, et un exemplaire roulé : la une se soulève, le rouleau avance.",
  category: "communication",
  tags: ["journal", "presse", "actualité", "article", "quotidien", "une"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [70, 96, 2.4], r: 1.2, inset: 0.4 },
    { kind: "box", at: [0, 0, 2.4], size: [70, 96, 1], r: 1.2, inset: 0.4, group: "front" },
    { kind: "box", at: [6, 6, 3.4], size: [58, 10, 1.2], r: 1, inset: 0.3, group: "front", tone: "accent" },
    { kind: "panel", face: "z", at: 3.5, rect: [6, 22, 38, 48], r: 1, group: "front" },
    { kind: "line", points: [[6, 22, 3.5], [22, 40, 3.5], [30, 30, 3.5], [38, 44, 3.5]], group: "front" },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [[44, 24 + k * 6, 3.5], [64, 24 + k * 6, 3.5]], group: "front" })),
    ...[0, 1, 2].flatMap((c) => [0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [[6 + c * 21, 56 + k * 7, 3.5], [c === 2 && k === 4 ? 14 + c * 21 : 22 + c * 21, 56 + k * 7, 3.5]], group: "front" }))),
    { kind: "cyl", axis: "x", at: [84, 70, 7], radius: 7, h: 54, inset: 1, group: "roll" },
    { kind: "line", points: [[86, 77, 7], [86, 77, 0]], group: "roll" },
    { kind: "box", at: [100, 68.5, 0], size: [3, 17, 14], r: 1, inset: 0.3, group: "roll" },
  ],
  groups: { front: { move: [0, 0, 8] }, roll: { move: [0, 12, 0] } },
  mark: "front",
};

export default figure;
