import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-clipboard",
  title: "Porte-bloc",
  description: "Un porte-bloc avec sa feuille et son crayon : la pince se lève, la feuille glisse, le crayon se soulève.",
  category: "fichiers",
  tags: ["porte-bloc", "formulaire", "liste", "inventaire", "checklist", "audit"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [64, 46, 2], r: 3 },
    { kind: "box", at: [6, 4, 2], size: [54, 38, 0.8], r: 0.8, inset: 0.3, group: "sheet" },
    ...[14, 22, 30, 38, 46].map((x, k): Part => ({ kind: "line", points: [[x, 14, 2.8], [x, k === 0 ? 30 : 36, 2.8]], group: "sheet" })),
    ...[14, 22, 30, 38, 46].map((x): Part => ({ kind: "panel", face: "z", at: 2.8, rect: [x - 2, 8, x + 2, 12], r: 0.6, group: "sheet" })),
    { kind: "box", at: [-2, 14, 2], size: [8, 18, 3], r: 1.5, group: "clip", tone: "accent" },
    { kind: "box", at: [-3, 19, 5], size: [5, 8, 3], r: 1.5, group: "clip", tone: "accent" },
    { kind: "cyl", axis: "y", at: [54, 6, 4.8], radius: 2, h: 30, group: "pencil" },
    { kind: "cyl", axis: "y", at: [54, 36, 4.8], radius: 2, top: 0.3, h: 6, inset: 0.3, group: "pencil" },
  ],
  groups: { clip: { move: [0, 0, 5] }, sheet: { move: [12, 0, 0] }, pencil: { move: [0, 0, 8] } },
  mark: "clip",
};

export default figure;
