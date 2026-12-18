import type { Figure } from "../types";

const figure: Figure = {
  slug: "plug-connector",
  title: "Connecteur d'API",
  description: "Une prise et son connecteur : au passage du pointeur, la fiche se débranche et montre ses broches.",
  category: "code",
  tags: ["api", "connecteur", "intégration", "prise", "webhook", "brancher", "connexion"],
  pro: false,
  parts: [
    { kind: "cyl", axis: "x", at: [-58, 0, 8], radius: 3, h: 30 },
    { kind: "box", at: [-30, -11, 0], size: [24, 22, 16], r: 3 },
    { kind: "panel", face: "x", at: -6, rect: [-6, 9, -2, 11], r: 0.8, strong: true },
    { kind: "panel", face: "x", at: -6, rect: [2, 9, 6, 11], r: 0.8, strong: true },
    { kind: "box", at: [-6, -5, 9], size: [7, 2.4, 1.6], r: 0.6, inset: 0.3, group: "plug" },
    { kind: "box", at: [-6, 2.6, 9], size: [7, 2.4, 1.6], r: 0.6, inset: 0.3, group: "plug" },
    { kind: "box", at: [1, -9, 2], size: [18, 18, 12], r: 3, group: "plug", tone: "accent" },
    { kind: "line", points: [[19, -9, 6], [19, 9, 6]], group: "plug" },
    { kind: "cyl", axis: "x", at: [19, 0, 8], radius: 3.4, top: 3, h: 34, group: "plug" },
  ],
  groups: { plug: { move: [14, 0, 0] } },
};

export default figure;
