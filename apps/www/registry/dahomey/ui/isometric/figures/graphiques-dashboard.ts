import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "graphiques-dashboard",
  title: "Écran de tableau de bord",
  description: "Un écran de tableau de bord : la carte de graphique sous le pointeur sort de l'écran.",
  category: "graphiques",
  tags: ["tableau de bord", "dashboard", "écran", "suivi", "reporting", "analytique"],
  pro: false,
  parts: [
    { kind: "taper", at: [-10, 20, 0], size: [22, 30, 2], top: [18, 26], r: 2 },
    { kind: "box", at: [-2, 32, 2], size: [4, 6, 12], r: 1 },
    { kind: "box", at: [0, 0, 12], size: [4, 70, 46], r: 3 },
    { kind: "panel", face: "x", at: 4, rect: [3, 15, 67, 55], r: 2, plate: true },
    // Card 0: bars.
    { kind: "box", at: [4, 6, 34], size: [1.5, 26, 18], r: 1.5, group: "bars" },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "extrude", axis: "x", from: 5.5, to: 7, profile: [[10 + k * 5.5, 37], [14 + k * 5.5, 37], [14 + k * 5.5, 40 + [4, 7, 5, 10][k]], [10 + k * 5.5, 40 + [4, 7, 5, 10][k]]], r: 0.4, group: "bars", tone: k === 3 ? "accent" : "base" })),
    // Card 1: a line.
    { kind: "box", at: [4, 36, 34], size: [1.5, 28, 18], r: 1.5, group: "line" },
    { kind: "line", points: [[5.5, 40, 38], [5.5, 46, 44], [5.5, 52, 40], [5.5, 60, 48]], strong: true, group: "line" },
    // Card 2: a pie.
    { kind: "box", at: [4, 6, 16], size: [1.5, 58, 14], r: 1.5, group: "pie" },
    { kind: "cyl", axis: "x", at: [5.5, 16, 23], radius: 5, h: 1.2, group: "pie" },
    ...[28, 34, 40, 46, 52].map((y, k): Part => ({ kind: "line", points: [[5.5, y, 20], [5.5, y, 20 + [3, 6, 4, 8, 5][k]]], group: "pie", strong: true })),
  ],
  groups: { bars: { move: [8, 0, 0] }, line: { move: [8, 0, 0] }, pie: { move: [8, 0, 0] } },
  mark: "bars",
};

export default figure;
