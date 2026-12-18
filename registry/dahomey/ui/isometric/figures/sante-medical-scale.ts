import type { Figure } from "../types";

// A doctor's column scale with its height rod and sliding weights.
const figure: Figure = {
  slug: "sante-medical-scale",
  title: "Balance médicale",
  description: "Une balance de cabinet à colonne et toise : le curseur du fléau glisse, la toise descend.",
  category: "sante",
  tags: ["balance", "pèse-personne", "toise", "poids", "consultation", "santé", "médecin"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -20, -2], size: [48, 44, 2], r: 3 },
    { kind: "box", at: [-14, -14, 0], size: [36, 32, 6], r: 3 },
    { kind: "box", at: [-12, -12, 6], size: [32, 28, 1], r: 2, inset: 0.4 },
    { kind: "box", at: [-16, -2, 0], size: [6, 8, 74], r: 2 },
    { kind: "box", at: [-10, -1, 52], size: [2, 26, 4], r: 1 },
    { kind: "line", points: [[-8, 2, 54], [-8, 22, 54]] },
    { kind: "box", at: [-10.5, 6, 51], size: [3, 4, 6], r: 1, group: "poise", tone: "accent" },
    { kind: "box", at: [-10, 24, 50], size: [3, 3, 8], r: 1 },
    { kind: "cyl", at: [-13, 2, 74], radius: 1, h: 20, inset: 0.2 },
    { kind: "box", at: [-13, -1, 92], size: [22, 6, 2], r: 0.8, group: "rod" },
  ],
  groups: { poise: { move: [0, 10, 0] }, rod: { move: [0, 0, -8] } },
  mark: "poise",
};

export default figure;
