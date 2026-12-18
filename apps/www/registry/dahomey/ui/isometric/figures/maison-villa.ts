import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "maison-villa",
  title: "Villa et piscine",
  description: "Une villa à toit plat, sa terrasse et sa piscine : la porte du garage remonte, le parasol se lève, l'arbre frémit.",
  category: "maison",
  tags: ["villa", "piscine", "maison", "terrasse", "garage", "immobilier", "moderne"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [96, 74, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [44, 62, 22], r: 1 },
    { kind: "panel", face: "x", at: 44, rect: [36, 2, 58, 17], r: 1, plate: true },
    { kind: "panel", face: "x", at: 44, rect: [36, 2, 58, 17], r: 1, plate: true, strong: true, group: "garage" },
    ...[6, 10, 14].map((z): Part => ({ kind: "line", points: [[44, 37, z], [44, 57, z]], group: "garage" })),
    { kind: "panel", face: "x", at: 44, rect: [6, 2, 20, 17], r: 1 },
    { kind: "panel", face: "y", at: 62, rect: [8, 6, 36, 16], r: 1 },
    { kind: "box", at: [0, 0, 22], size: [30, 36, 18], r: 1 },
    { kind: "panel", face: "x", at: 30, rect: [6, 26, 30, 36], r: 1 },
    { kind: "panel", face: "y", at: 36, rect: [6, 26, 24, 36], r: 1 },
    { kind: "box", at: [-2, -2, 40], size: [34, 40, 2], r: 1 },
    { kind: "line", points: [[44, 38, 28], [44, 62, 28], [32, 62, 28]], strong: true },
    { kind: "cyl", at: [38, 50, 22], radius: 0.8, h: 12, inset: 0.2, group: "parasol" },
    { kind: "cyl", at: [38, 50, 32], radius: 10, top: 0.6, h: 6, inset: 0.4, group: "parasol", tone: "accent" },
    { kind: "box", at: [54, 4, -0.5], size: [28, 40, 1], r: 3 },
    { kind: "panel", face: "z", at: 0.5, rect: [57, 7, 79, 41], r: 2, plate: true },
    { kind: "line", points: [[62, 14, 0.6], [66, 18, 0.6], [70, 14, 0.6], [74, 18, 0.6]] },
    { kind: "cyl", at: [70, 58, 0], radius: 1.4, h: 14, inset: 0.3, group: "tree" },
    { kind: "sphere", at: [70, 58, 22], radius: 9, group: "tree" },
  ],
  groups: { garage: { move: [0, 0, 11] }, parasol: { move: [0, 0, 7] }, tree: { move: [0, 0, 4] } },
  mark: "parasol",
};

export default figure;
