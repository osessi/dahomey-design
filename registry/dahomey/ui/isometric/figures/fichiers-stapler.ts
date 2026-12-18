import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-stapler",
  title: "Agrafeuse",
  description: "Une agrafeuse posée sur une liasse : le bras se relève, la liasse glisse hors de la mâchoire.",
  category: "fichiers",
  tags: ["agrafeuse", "agrafe", "liasse", "papier", "fournitures", "bureau"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 2, 0], size: [58, 14, 4], r: 2 },
    { kind: "box", at: [26, -16, 4], size: [40, 30, 2.4], r: 1, inset: 0.4, group: "papers" },
    ...[-10, -4, 2].map((y, k): Part => ({ kind: "line", points: [[34, y, 6.4], [k === 0 ? 46 : 58, y, 6.4]], group: "papers" })),
    { kind: "box", at: [0, 3, 4], size: [12, 12, 8], r: 2 },
    { kind: "extrude", axis: "y", from: 3, to: 15, profile: [[1, 9], [54, 9], [61, 11.5], [56, 16], [1, 16]], r: 2, ridges: [3], group: "arm", tone: "accent" },
    { kind: "panel", face: "y", at: 15, rect: [16, 11, 46, 13.5], r: 1.2, group: "arm" },
  ],
  groups: { arm: { move: [0, 0, 10] }, papers: { move: [10, -6, 0] } },
  mark: "arm",
};

export default figure;
