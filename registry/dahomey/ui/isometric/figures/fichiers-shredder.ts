import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-shredder",
  title: "Destructeur de documents",
  description: "Un destructeur de documents : la feuille sous le pointeur descend dans la fente, le bac se tire.",
  category: "fichiers",
  tags: ["destructeur", "broyeur", "confidentialité", "papier", "suppression", "rgpd"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 2, 0], size: [34, 40, 34], r: 2, group: "bin" },
    ...[8, 13, 18, 23, 28, 33, 38].map((y, k): Part => ({ kind: "line", points: [[34, y, 8 + (k % 3) * 3], [34, y, 28]], group: "bin" })),
    { kind: "panel", face: "x", at: 34, rect: [16, 4, 28, 7], r: 1.5, group: "bin", strong: true },
    { kind: "box", at: [-2, 0, 34], size: [19, 44, 9], r: 2 },
    { kind: "box", at: [17, 6, 30], size: [1.4, 32, 34], r: 0.5, inset: 0.3, group: "sheet", tone: "accent" },
    ...[52, 47, 42].map((z, k): Part => ({ kind: "line", points: [[18.4, 11, z], [18.4, k === 0 ? 24 : 33, z]], group: "sheet" })),
    { kind: "box", at: [18.4, 0, 34], size: [19.6, 44, 9], r: 2 },
    { kind: "dots", points: [[38, 38, 38.5]], level: "on", size: 1.4 },
  ],
  groups: { sheet: { move: [0, 0, -12] }, bin: { move: [12, 0, 0] } },
  mark: "sheet",
};

export default figure;
