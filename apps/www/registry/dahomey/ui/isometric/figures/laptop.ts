import type { Figure, Vec3 } from "../types";

const keys: Vec3[] = [0, 1, 2, 3].flatMap((i) => Array.from({ length: 9 }, (_, j) => [9 + i * 4.5, 11 + j * 4.6, 3] as Vec3));

const figure: Figure = {
  slug: "laptop",
  title: "Ordinateur portable",
  description: "Un ordinateur portable ouvert : la fenêtre sous le pointeur sort de l'écran.",
  category: "bureau",
  tags: ["ordinateur", "portable", "laptop", "travail", "bureau", "télétravail", "écran"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, 0, 3], size: [3, 60, 40], r: 2.5 },
    { kind: "panel", face: "x", at: 0, rect: [3, 4, 57, 38], r: 1.5, plate: true },
    { kind: "box", at: [0, 8, 14], size: [2, 26, 20], r: 1.5, inset: 0.6, group: "w1" },
    { kind: "line", points: [[2, 30, 29], [2, 12, 29]], group: "w1" },
    { kind: "line", points: [[2, 30, 24], [2, 16, 24]], group: "w1" },
    { kind: "box", at: [0, 30, 8], size: [2, 24, 18], r: 1.5, inset: 0.6, group: "w2", tone: "accent" },
    { kind: "line", points: [[2, 33, 13], [2, 38, 19], [2, 43, 15], [2, 51, 22]], group: "w2", strong: true },
    { kind: "box", at: [0, 0, 0], size: [44, 60, 3], r: 2.5 },
    { kind: "dots", points: keys, level: "off", size: 1.1 },
    { kind: "panel", face: "z", at: 3, rect: [29, 22, 39, 38], r: 1.5 },
  ],
  groups: { w1: { move: [9, 0, 0] }, w2: { move: [12, 0, 0] } },
  mark: "w2",
};

export default figure;
