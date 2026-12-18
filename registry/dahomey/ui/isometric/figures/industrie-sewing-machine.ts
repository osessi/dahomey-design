import type { Figure } from "../types";

const figure: Figure = {
  slug: "industrie-sewing-machine",
  title: "Machine à coudre",
  description: "Une machine à coudre d'atelier et son tissu : l'aiguille pique, le tissu avance, la bobine se soulève.",
  category: "industrie",
  tags: ["couture", "machine à coudre", "textile", "tailleur", "pagne", "atelier", "confection"],
  pro: false,
  parts: [
    { kind: "cyl", axis: "x", at: [-5, 10, 28], radius: 7, h: 3, inset: 1 },
    { kind: "box", at: [-6, -6, 0], size: [64, 32, 3], r: 1.5 },
    { kind: "box", at: [0, 2, 3], size: [48, 16, 5], r: 2 },
    { kind: "box", at: [0, 3, 8], size: [12, 14, 20], r: 2 },
    { kind: "box", at: [0, 3, 26], size: [44, 14, 9], r: 3 },
    { kind: "cyl", at: [16, 10, 35], radius: 1, h: 4, inset: 0.3, group: "spool" },
    { kind: "cyl", at: [16, 10, 35.5], radius: 3, h: 4, inset: 0.6, group: "spool" },
    { kind: "box", at: [14, -10, 8], size: [40, 30, 0.8], r: 1, group: "cloth", tone: "accent" },
    { kind: "line", points: [[18, 10, 8.8], [50, 10, 8.8]], group: "cloth" },
    { kind: "box", at: [34, 5, 14], size: [8, 10, 12], r: 2 },
    { kind: "cyl", at: [38, 10, 9], radius: 0.6, h: 6, inset: 0.2, group: "needle" },
    { kind: "box", at: [36, 7, 9], size: [5, 6, 1], r: 0.5, inset: 0.2, group: "needle" },
    { kind: "line", points: [[16, 10, 39.5], [38, 10, 35], [38, 10, 26]] },
  ],
  groups: { needle: { move: [0, 0, -2.5] }, cloth: { move: [-8, 0, 0] }, spool: { move: [0, 0, 6] } },
  mark: "cloth",
};

export default figure;
