import type { Figure } from "../types";

const figure: Figure = {
  slug: "robot-arm",
  title: "Bras robotisé",
  description: "Un bras robotisé au-dessus de son poste : la pièce sous le pointeur monte vers la pince.",
  category: "industrie",
  tags: ["robot", "bras", "automatisation", "industrie 4.0", "chaîne", "production", "machine"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -16, -3], size: [74, 34, 3], r: 3 },
    { kind: "cyl", at: [0, 0, 0], radius: 12, h: 6, inset: 1 },
    { kind: "cyl", at: [0, 0, 6], radius: 7, h: 8, inset: 1 },
    { kind: "extrude", axis: "y", from: -3, to: 3, profile: [[-3, 12], [3, 12], [18, 40], [12, 40]], r: 1 },
    { kind: "cyl", axis: "y", at: [15, -4.5, 40], radius: 4.5, h: 9, tone: "accent" },
    { kind: "extrude", axis: "y", from: -2.5, to: 2.5, profile: [[15, 36.5], [15, 43.5], [42, 36], [42, 31]], r: 1 },
    { kind: "cyl", axis: "y", at: [42, -3.5, 33.5], radius: 3.5, h: 7 },
    { kind: "box", at: [40, -1.5, 22], size: [4, 3, 9], r: 1 },
    { kind: "box", at: [38, -5, 18], size: [2, 10, 4], r: 0.5, inset: 0.3 },
    { kind: "box", at: [44, -5, 18], size: [2, 10, 4], r: 0.5, inset: 0.3 },
    { kind: "box", at: [35, -6, 0], size: [14, 12, 8], r: 1.5, group: "piece", tone: "accent" },
  ],
  groups: { piece: { move: [0, 0, 9] } },
};

export default figure;
