import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 0], size: [2.5, 2.5, 26], r: 0.8, inset: 0.4 });

const figure: Figure = {
  slug: "logistique-packing-station",
  title: "Poste d'emballage",
  description: "Un établi d'emballage : le dévidoir de ruban file le long du carton, le rouleau de papier glisse vers vous.",
  category: "logistique",
  tags: ["emballage", "carton", "ruban adhésif", "préparation", "commande", "expédition"],
  pro: false,
  parts: [
    leg(1, 1),
    leg(66.5, 1),
    leg(1, 33.5),
    { kind: "box", at: [0, 0, 26], size: [70, 37, 3], r: 1.5 },
    leg(66.5, 33.5),
    { kind: "cyl", axis: "x", at: [6, 4, 29 + 6], radius: 6, h: 24, inset: 1, group: "roll" },
    { kind: "cyl", axis: "x", at: [4, 4, 35], radius: 1.6, h: 28, inset: 0.4, group: "roll" },
    { kind: "box", at: [34, 8, 29], size: [28, 24, 16], r: 0.8 },
    { kind: "line", points: [[48, 32, 45], [48, 32, 38]], strong: true },
    { kind: "line", points: [[34.5, 20, 45], [61.5, 20, 45]], strong: true },
    { kind: "box", at: [30, 19, 45], size: [9, 2, 10], r: 0.8, inset: 0.4, group: "gun" },
    { kind: "cyl", axis: "y", at: [36, 18, 50], radius: 4.5, h: 4, inset: 1, group: "gun", tone: "accent" },
    { kind: "line", points: [[34, 21, 47], [28, 21, 56]], strong: true, group: "gun" },
    { kind: "box", at: [8, 22, 29], size: [16, 12, 2], r: 0.6, inset: 0.3, group: "sheets" },
    { kind: "box", at: [9, 23, 31], size: [16, 12, 2], r: 0.6, inset: 0.3, group: "sheets" },
  ],
  groups: { gun: { move: [18, 0, 0] }, roll: { move: [0, 10, 0] }, sheets: { move: [0, 0, 5] } },
  mark: "gun",
};

export default figure;
