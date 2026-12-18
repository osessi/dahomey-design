import type { Figure } from "../types";

// A canari: the round terracotta water jar on its ring, its calabash lid and the drinking cup on top.
const figure: Figure = {
  slug: "afrique-canari",
  title: "Canari",
  description: "Un canari de terre cuite qui garde l'eau fraîche, son couvercle et sa tasse en calebasse : la tasse se lève, puis le couvercle.",
  category: "afrique",
  tags: ["canari", "jarre", "terre cuite", "eau", "poterie", "calebasse", "bénin"],
  pro: false,
  parts: [
    { kind: "cyl", at: [4, -4, -2], radius: 38, h: 2 },
    { kind: "cyl", at: [30, -22, 0], radius: 4, top: 7, h: 5, rings: [[2, 6]], inset: 0.5, group: "cup" },
    { kind: "cyl", at: [0, 0, 0], radius: 12, top: 11, h: 4, inset: 0.6 },
    { kind: "cyl", at: [0, 0, 2], radius: 12, top: 9, h: 40, rings: [[2, 15], [5, 18.5], [9, 21.5], [14, 23], [19, 23], [24, 21.5], [29, 18.5], [34, 14]], inset: 1.2, tone: "accent" },
    { kind: "line", points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
      const a = -Math.PI / 4 + (k / 12) * Math.PI;
      return [23 * Math.cos(a), 23 * Math.sin(a), 16 + (k % 2) * 2];
    }) },
    { kind: "cyl", at: [0, 0, 42], radius: 10, top: 11, h: 3, inset: 0.5 },
    { kind: "cyl", at: [0, 0, 45], radius: 12, top: 4, h: 6, rings: [[2, 11.4]], inset: 0.6, group: "lid" },
  ],
  groups: { cup: { move: [0, 0, 6] }, lid: { move: [0, 0, 6] } },
  mark: "lid",
};

export default figure;
