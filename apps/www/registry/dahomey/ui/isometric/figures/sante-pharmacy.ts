import type { Figure, Part } from "../types";

// Shelves seen through the shop window: rows of small boxes and bottles.
const stock: Part[] = [];
for (const z of [6, 15]) for (const y of [4, 12, 20]) stock.push({ kind: "panel", face: "x", at: 30, rect: [y, z, y + 5, z + 6], r: 0.6 });

const figure: Figure = {
  slug: "sante-pharmacy",
  title: "Pharmacie",
  description: "Une pharmacie de quartier, son enseigne en croix et son auvent : la croix s'allume et se lève, l'auvent se déroule.",
  category: "sante",
  tags: ["pharmacie", "officine", "médicament", "commerce", "santé", "quartier", "pharmacien"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -10, -2], size: [56, 66, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [30, 50, 36], r: 1 },
    { kind: "box", at: [-1, -1, 36], size: [32, 52, 3], r: 1 },
    { kind: "panel", face: "x", at: 30, rect: [2, 3, 27, 24], r: 1, plate: true },
    ...stock,
    { kind: "panel", face: "x", at: 30, rect: [31, 0, 44, 24], r: 1, plate: true, strong: true },
    { kind: "line", points: [[30.1, 41, 10], [30.1, 41, 14]], strong: true },
    { kind: "panel", face: "y", at: 50, rect: [6, 10, 22, 22], r: 1 },
    { kind: "extrude", axis: "y", from: 1, to: 48, profile: [[30, 28], [30, 30], [40, 25], [40, 23]], r: 0.6, group: "awning" },
    { kind: "box", at: [30, 22, 28], size: [3, 2, 1], r: 0.3, inset: 0.1 },
    { kind: "box", at: [30, -7, 30], size: [5, 2, 2], r: 0.4, inset: 0.2 },
    { kind: "box", at: [35, -10, 22], size: [2.5, 4, 16], r: 0.6, group: "cross", tone: "accent" },
    { kind: "box", at: [35, -16, 28], size: [2.5, 16, 4], r: 0.6, group: "cross", tone: "accent" },
  ],
  groups: { cross: { move: [0, 0, 5] }, awning: { move: [5, 0, -2] } },
  mark: "cross",
};

export default figure;
