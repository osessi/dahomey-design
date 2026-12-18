import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "industrie-drill-press",
  title: "Perceuse à colonne",
  description: "Une perceuse à colonne et sa pièce serrée sur la table : la tête descend, le foret plonge vers le bloc.",
  category: "industrie",
  tags: ["perceuse", "colonne", "perçage", "atelier", "machine-outil", "foret"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [32, 26, 4], r: 1.5 },
    { kind: "cyl", at: [6, 13, 4], radius: 3, h: 52, inset: 0.6 },
    { kind: "cyl", at: [6, 13, 22], radius: 4.2, h: 4, inset: 0.6 },
    { kind: "box", at: [10, 4, 23], size: [22, 18, 2.4], r: 1 },
    { kind: "box", at: [16, 8, 25.4], size: [12, 10, 3], r: 0.6 },
    { kind: "box", at: [18, 9, 28.4], size: [8, 8, 5], r: 0.6, group: "piece", tone: "accent" },
    { kind: "cyl", at: [-4, 13, 50], radius: 6, h: 10, inset: 1, group: "head" },
    { kind: "box", at: [2, 6, 46], size: [26, 14, 12], r: 2.5, group: "head" },
    { kind: "cyl", at: [22, 13, 41], radius: 2.6, h: 5, inset: 0.5, group: "head" },
    { kind: "cyl", at: [22, 13, 35], radius: 0.7, h: 6, inset: 0.2, group: "head" },
    ...[0, 2.1, 4.2].map((a): Part => ({ kind: "line", points: [[14, 20, 50], [14 + 9 * Math.cos(a), 20 + 4, 50 + 9 * Math.sin(a)]], strong: true, group: "head" })),
  ],
  groups: { head: { move: [0, 0, -5] }, piece: { move: [0, 0, 6] } },
  mark: "head",
};

export default figure;
