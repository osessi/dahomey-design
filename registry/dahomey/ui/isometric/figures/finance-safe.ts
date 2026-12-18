import type { Figure } from "../types";

// A safe with its door swung open toward the viewer, showing shelves, bundles and a deposit drawer.
const figure: Figure = {
  slug: "finance-safe",
  title: "Coffre-fort",
  description: "Un coffre-fort à la porte ouverte : les liasses glissent hors de l'étagère, le tiroir sort, la porte s'ouvre en grand.",
  category: "finance",
  tags: ["coffre-fort", "épargne", "banque", "liasses", "sécurité", "argent"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [54, 46, 60], r: 3 },
    { kind: "panel", face: "y", at: 46, rect: [5, 5, 49, 55], r: 2, plate: true },
    { kind: "line", points: [[5, 46, 31], [49, 46, 31]] },
    { kind: "box", at: [9, 40, 35], size: [14, 6, 6], r: 1, group: "cash" },
    { kind: "box", at: [9, 40, 41], size: [14, 6, 6], r: 1, group: "cash", tone: "accent" },
    { kind: "box", at: [27, 40, 35], size: [16, 6, 9], r: 1, group: "cash" },
    { kind: "panel", face: "y", at: 46, rect: [12, 37, 20, 39], r: 0.4, group: "cash" },
    { kind: "box", at: [9, 34, 9], size: [36, 12, 14], r: 1.5, group: "drawer" },
    { kind: "panel", face: "y", at: 46, rect: [22, 14, 32, 17], r: 1.2, strong: true, group: "drawer" },
    { kind: "box", at: [-5, 46, 3], size: [5, 46, 54], r: 2, group: "door" },
    { kind: "panel", face: "x", at: 0, rect: [52, 8, 86, 52], r: 2, group: "door" },
    { kind: "cyl", axis: "x", at: [0, 69, 30], radius: 9, h: 2, inset: 1, group: "door" },
    { kind: "dots", points: [[0, 50.5, 12], [0, 50.5, 30], [0, 50.5, 48], [0, 87.5, 12], [0, 87.5, 48]], size: 1.3, group: "door" },
    { kind: "box", at: [2, 4, -4], size: [6, 6, 4], r: 1 },
    { kind: "box", at: [46, 4, -4], size: [6, 6, 4], r: 1 },
    { kind: "box", at: [46, 38, -4], size: [6, 6, 4], r: 1 },
  ],
  groups: { cash: { move: [0, 12, 0] }, drawer: { move: [0, 14, 0] }, door: { move: [-8, 6, 0] } },
  mark: "cash",
};

export default figure;
