import type { Figure, Part } from "../types";

// Tracks as [y, filled length].
const tracks: [number, number][] = [
  [6, 30],
  [18, 44],
  [30, 20],
];

const figure: Figure = {
  slug: "graphiques-progress-bars",
  title: "Barres de progression",
  description: "Trois barres de progression dans leurs rails : la barre sous le pointeur avance vers l'objectif.",
  category: "graphiques",
  tags: ["progression", "avancement", "objectif", "pourcentage", "projet", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, -3], size: [70, 42, 3], r: 3 },
    ...tracks.flatMap(([y, len], i): Part[] => [
      { kind: "box", at: [4, y, 0], size: [62, 7, 1.5], r: 3.5, inset: 0.5 },
      { kind: "box", at: [4, y + 0.6, 1.5], size: [len, 5.8, 3], r: 2.9, inset: 0.6, group: `p${i}`, tone: i === 1 ? "accent" : "base" },
    ]),
    { kind: "line", points: [[60, 3, 0], [60, 3, 10]], strong: true },
    { kind: "extrude", axis: "x", from: 59.6, to: 60.4, profile: [[3, 6], [12, 8], [3, 10]], r: 0.4 },
  ],
  groups: { p0: { move: [12, 0, 0] }, p1: { move: [12, 0, 0] }, p2: { move: [14, 0, 0] } },
  mark: "p1",
};

export default figure;
