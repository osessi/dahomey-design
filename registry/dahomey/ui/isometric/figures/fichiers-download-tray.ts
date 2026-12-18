import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-download-tray",
  title: "Téléchargement",
  description: "Une flèche qui descend dans un bac : la flèche plonge vers le bac, le fichier reçu se soulève.",
  category: "fichiers",
  tags: ["téléchargement", "download", "réception", "bac", "fichier", "import"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [50, 50, 3], r: 3 },
    { kind: "box", at: [0, 0, 3], size: [50, 3, 8], r: 1 },
    { kind: "box", at: [0, 3, 3], size: [3, 47, 8], r: 1 },
    { kind: "box", at: [10, 12, 3], size: [28, 24, 1], r: 1, inset: 0.3, group: "file" },
    ...[18, 23, 28].map((y, k): Part => ({ kind: "line", points: [[16, y, 4], [k === 0 ? 24 : 32, y, 4]], group: "file" })),
    { kind: "box", at: [47, 3, 3], size: [3, 47, 8], r: 1 },
    { kind: "box", at: [3, 47, 3], size: [44, 3, 8], r: 1 },
    { kind: "extrude", axis: "y", from: 23.5, to: 26.5, profile: [[21, 34], [29, 34], [29, 52], [21, 52]], r: 1, group: "arrow", tone: "accent" },
    { kind: "extrude", axis: "y", from: 23.5, to: 26.5, profile: [[14, 34], [36, 34], [25, 22]], r: 1.2, group: "arrow", tone: "accent" },
  ],
  groups: { arrow: { move: [0, 0, -8] }, file: { move: [0, 0, 8] } },
  mark: "arrow",
};

export default figure;
