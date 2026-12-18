import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "archive-box",
  title: "Boîte d'archives",
  description: "Une boîte d'archives : son couvercle se lève et laisse voir les dossiers rangés.",
  category: "fichiers",
  tags: ["archives", "boîte", "carton", "rangement", "sauvegarde", "historique"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [50, 36, 30], r: 2 },
    { kind: "panel", face: "z", at: 30, rect: [2.5, 2.5, 47.5, 33.5], r: 1.5, plate: true },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "box", at: [5 + k * 8.5, 5, 30], size: [6.5, 26, 3 + (k % 2) * 3], r: 1, inset: 0.6, tone: k === 2 ? "accent" : "base" })),
    { kind: "panel", face: "x", at: 50, rect: [13, 18, 23, 22], r: 2, strong: true },
    { kind: "panel", face: "y", at: 36, rect: [10, 8, 32, 18], r: 1.5, plate: true },
    { kind: "line", points: [[14, 36, 14], [28, 36, 14]] },
    { kind: "box", at: [-1.5, -1.5, 26], size: [53, 39, 8], r: 2.5, group: "lid" },
  ],
  groups: { lid: { move: [0, 0, 18] } },
};

export default figure;
