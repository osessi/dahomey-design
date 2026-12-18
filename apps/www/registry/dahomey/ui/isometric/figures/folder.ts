import type { Figure, Part } from "../types";

// Sheets standing in the folder, back to front: [x, height].
const sheets: [number, number][] = [
  [5, 46],
  [8, 42],
  [11, 38],
];

const figure: Figure = {
  slug: "folder",
  title: "Dossier",
  description: "Un dossier ouvert rempli de feuilles : la feuille sous le pointeur sort du dossier.",
  category: "fichiers",
  tags: ["dossier", "fichiers", "documents", "classement", "rangement", "archive"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [4, 64, 46], r: 2 },
    { kind: "box", at: [0, 40, 45], size: [4, 20, 5], r: 1.5 },
    ...sheets.flatMap(([x, h], i): Part[] => [
      { kind: "box", at: [x, 5 + i * 2, 2], size: [1.6, 52, h], r: 1, inset: 0.5, group: `s${i}`, tone: i === 1 ? "accent" : "base" },
      { kind: "line", points: [[x + 1.6, 49 + i * 2, h - 4], [x + 1.6, 23 + i * 2, h - 4]], group: `s${i}` },
      { kind: "line", points: [[x + 1.6, 49 + i * 2, h - 9], [x + 1.6, 31 + i * 2, h - 9]], group: `s${i}` },
    ]),
    { kind: "box", at: [14, 0, 0], size: [4, 64, 30], r: 2 },
    { kind: "panel", face: "x", at: 18, rect: [40, 18, 56, 24], r: 1.5 },
  ],
  groups: { s0: { move: [0, 0, 12] }, s1: { move: [0, 0, 14] }, s2: { move: [0, 0, 16] } },
  mark: "s1",
  spread: 0.25,
};

export default figure;
