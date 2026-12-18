import type { Figure, Part } from "../types";

// Source tank → pipe → processing unit → pipe → warehouse, laid along x (back left to front right).
const pipe = (x0: number, x1: number): Part[] => [
  { kind: "cyl", axis: "x", at: [x0, 0, 8], radius: 3, h: x1 - x0, inset: 0.6 },
  { kind: "cyl", axis: "x", at: [x0 - 1, 0, 8], radius: 4, h: 2, inset: 0.4 },
  { kind: "cyl", axis: "x", at: [x1 - 1, 0, 8], radius: 4, h: 2, inset: 0.4 },
];

const figure: Figure = {
  slug: "data-pipeline",
  title: "Pipeline de données",
  description: "Une source, une unité de traitement et un entrepôt reliés par des conduites : chaque étape se soulève au pointeur.",
  category: "donnees",
  tags: ["pipeline", "etl", "flux", "traitement", "entrepôt", "ingestion"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -16, -3], size: [134, 32, 3], r: 3 },
    { kind: "cyl", at: [0, 0, 0], radius: 12, h: 22, group: "src" },
    { kind: "cyl", at: [0, 0, 22], radius: 12, top: 4, h: 6, inset: 0.6, group: "src" },
    ...pipe(12, 34),
    { kind: "cyl", at: [23, 0, 11], radius: 3, h: 3, inset: 0.6, group: "valve" },
    { kind: "cyl", at: [23, 0, 14], radius: 5, h: 1.2, inset: 0.6, group: "valve", tone: "accent" },
    { kind: "box", at: [34, -12, 0], size: [26, 24, 18], r: 2.5, group: "proc" },
    { kind: "panel", face: "x", at: 60, rect: [-8, 5, 8, 13], r: 1.5, group: "proc" },
    { kind: "dots", points: [[60, 6, 15], [60, 3, 15]], level: "on", size: 1, group: "proc" },
    ...[40, 46, 52].map((x): Part => ({ kind: "line", points: [[x, -10, 18], [x, 10, 18]], group: "proc" })),
    ...pipe(60, 84),
    ...[0, 1, 2].map((i): Part => ({ kind: "cyl", at: [98, 0, i * 9], radius: 13, h: 7, inset: 1, group: "store" })),
  ],
  groups: { src: { move: [0, 0, 6] }, valve: { move: [0, 0, 6] }, proc: { move: [0, 0, 6] }, store: { move: [0, 0, 6] } },
  mark: "valve",
  spread: 0.2,
};

export default figure;
