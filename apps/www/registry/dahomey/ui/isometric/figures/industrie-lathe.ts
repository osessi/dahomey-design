import type { Figure } from "../types";

const figure: Figure = {
  slug: "industrie-lathe",
  title: "Tour d'usinage",
  description: "Un tour à métaux et sa barre en rotation : le chariot porte-outil avance, la contre-pointe recule.",
  category: "industrie",
  tags: ["tour", "tournage", "usinage", "métal", "atelier", "machine-outil", "mécanique"],
  pro: false,
  parts: [
    { kind: "box", at: [2, 2, 0], size: [12, 14, 10], r: 1.2 },
    { kind: "box", at: [56, 2, 0], size: [12, 14, 10], r: 1.2 },
    { kind: "box", at: [0, 0, 10], size: [72, 18, 6], r: 1.5 },
    { kind: "line", points: [[16, 4, 16], [70, 4, 16]] },
    { kind: "box", at: [0, 0, 16], size: [16, 18, 20], r: 1.5 },
    { kind: "panel", face: "y", at: 18, rect: [3, 21, 12, 31], r: 1 },
    { kind: "cyl", axis: "x", at: [16, 9, 27], radius: 6.5, h: 4, inset: 1 },
    { kind: "cyl", axis: "x", at: [20, 9, 27], radius: 3, h: 32, inset: 0.6, tone: "accent" },
    { kind: "box", at: [56, 2, 16], size: [12, 14, 14], r: 1.5, group: "tail" },
    { kind: "cyl", axis: "x", at: [50, 9, 27], radius: 2, h: 6, top: 1.4, inset: 0.4, group: "tail" },
    { kind: "cyl", axis: "x", at: [48, 9, 27], radius: 0.4, top: 2, h: 2, inset: 0.2, group: "tail" },
    { kind: "box", at: [30, -2, 16], size: [14, 24, 4], r: 1, group: "carriage" },
    { kind: "box", at: [33, 12, 20], size: [8, 8, 6], r: 1, group: "carriage" },
    { kind: "box", at: [36, 9.5, 24], size: [2.4, 4, 2], r: 0.4, inset: 0.2, group: "carriage" },
    { kind: "panel", face: "y", at: 22, rect: [32, 2, 42, 14], r: 1, group: "carriage" },
    { kind: "cyl", axis: "y", at: [37, 22, 10], radius: 3, h: 1.5, inset: 0.5, group: "carriage" },
  ],
  groups: { carriage: { move: [-10, 0, 0] }, tail: { move: [8, 0, 0] } },
  mark: "carriage",
};

export default figure;
