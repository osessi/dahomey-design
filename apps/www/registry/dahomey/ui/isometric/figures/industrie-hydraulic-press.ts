import type { Figure, Part } from "../types";

const column = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 10], radius: 2.2, h: 44, inset: 0.6 });

const figure: Figure = {
  slug: "industrie-hydraulic-press",
  title: "Presse hydraulique",
  description: "Une presse à quatre colonnes : le coulisseau descend vers la pièce, la pièce emboutie sort de la presse.",
  category: "industrie",
  tags: ["presse", "hydraulique", "emboutissage", "métal", "atelier", "machine-outil"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [40, 30, 10], r: 1.5 },
    { kind: "box", at: [4, 3, 10], size: [32, 24, 3], r: 1, inset: 0.6 },
    column(4, 4),
    column(4, 26),
    column(36, 4),
    { kind: "box", at: [12, 9, 13], size: [16, 12, 4], r: 1, group: "piece", tone: "accent" },
    { kind: "cyl", at: [20, 15, 38], radius: 4, h: 16, inset: 0.8, group: "ram" },
    { kind: "box", at: [6, 4, 32], size: [28, 22, 6], r: 1.2, group: "ram" },
    column(36, 26),
    { kind: "box", at: [-2, -2, 54], size: [44, 34, 10], r: 1.5 },
    { kind: "line", points: [[-2, 28, 60], [-8, 28, 60], [-8, 28, 8], [-12, 28, 4]], strong: true },
    { kind: "box", at: [-18, 22, 0], size: [10, 12, 8], r: 1.5 },
    { kind: "cyl", axis: "y", at: [-13, 34, 4], radius: 2.5, h: 1, inset: 0.4 },
  ],
  groups: { ram: { move: [0, 0, -12] }, piece: { move: [18, 0, 0] } },
  mark: "ram",
};

export default figure;
