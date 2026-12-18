import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 0], size: [3, 3, 52], r: 1, inset: 0.5 });
const beam = (y: number): Part => ({ kind: "box", at: [-2, y, 52], size: [62, 3, 4], r: 1, inset: 0.5 });
const cable = (x: number, y: number): Part => ({ kind: "line", points: [[x, y, 52], [x, y, 18]], ends: ["trolley", "box"] });
const rail = (y: number): Part => ({ kind: "line", points: [[-10, y, 0], [72, y, 0]] });

const figure: Figure = {
  slug: "logistique-gantry-crane",
  title: "Portique à conteneurs",
  description: "Un portique de quai qui lève un conteneur : le chariot roule sur la poutre, le conteneur monte au bout des câbles.",
  category: "logistique",
  tags: ["portique", "grue", "port", "conteneur", "levage", "quai", "terminal"],
  pro: false,
  parts: [
    rail(1.5),
    rail(43.5),
    leg(0, 0),
    leg(55, 0),
    beam(0),
    { kind: "box", at: [-4, -2, 0], size: [10, 7, 4], r: 1.5 },
    { kind: "box", at: [51, -2, 0], size: [10, 7, 4], r: 1.5 },
    { kind: "box", at: [64, 6, 0], size: [16, 32, 13], r: 0.8 },
    { kind: "box", at: [14, 8, 0], size: [32, 28, 14], r: 0.8, inset: 0.8, group: "box", tone: "accent" },
    ...[18, 22, 26, 30, 34, 38, 42].map((x): Part => ({ kind: "line", points: [[x, 36, 1.5], [x, 36, 12.5]], group: "box" })),
    { kind: "box", at: [13, 7, 14], size: [34, 30, 3], r: 0.6, inset: 0.4, group: "box" },
    cable(18, 12),
    cable(42, 12),
    cable(18, 32),
    cable(42, 32),
    { kind: "box", at: [12, -1, 55], size: [36, 46, 5], r: 1.5, group: "trolley" },
    { kind: "box", at: [14, 30, 60], size: [12, 12, 8], r: 1.5, group: "trolley" },
    beam(42),
    leg(0, 42),
    leg(55, 42),
    { kind: "box", at: [-4, 40, 0], size: [10, 7, 4], r: 1.5 },
    { kind: "box", at: [51, 40, 0], size: [10, 7, 4], r: 1.5 },
  ],
  groups: { box: { move: [0, 0, 16] }, trolley: { move: [8, 0, 0] } },
  mark: "box",
};

export default figure;
