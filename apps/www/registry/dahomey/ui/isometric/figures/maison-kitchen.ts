import type { Figure, Part } from "../types";

/** A wall cabinet with its two doors, on the back wall. */
const cabinet = (y: number, group: string, accent = false): Part[] => [
  { kind: "box", at: [0, y, 50], size: [13, 26, 18], r: 1.2, group, tone: accent ? "accent" : "base" },
  { kind: "panel", face: "x", at: 13, rect: [y + 1.5, 51.5, y + 12.5, 66.5], r: 1, group },
  { kind: "panel", face: "x", at: 13, rect: [y + 13.5, 51.5, y + 24.5, 66.5], r: 1, group },
];

const figure: Figure = {
  slug: "maison-kitchen",
  title: "Cuisine équipée",
  description: "Un plan de travail, son évier et ses placards : le placard sous le pointeur avance, le tiroir s'ouvre.",
  category: "maison",
  tags: ["cuisine", "évier", "placard", "plan de travail", "tiroir", "maison", "équipement"],
  pro: false,
  parts: [
    { kind: "box", at: [-5, -4, 0], size: [5, 94, 72], r: 1.5 },
    ...cabinet(2, "cab0"),
    ...cabinet(30, "cab1", true),
    { kind: "box", at: [0, 0, 0], size: [26, 86, 30], r: 1.2 },
    { kind: "panel", face: "x", at: 26, rect: [2, 2, 26, 27], r: 1 },
    { kind: "panel", face: "x", at: 26, rect: [58, 2, 84, 27], r: 1 },
    { kind: "panel", face: "x", at: 26, rect: [30, 2, 54, 19], r: 1 },
    { kind: "box", at: [-1, -1, 30], size: [28, 88, 3], r: 1 },
    { kind: "panel", face: "z", at: 33, rect: [6, 6, 22, 26], r: 3, plate: true },
    { kind: "line", points: [[3, 16, 33], [3, 16, 42], [10, 16, 42], [10, 16, 39]], strong: true },
    { kind: "box", at: [22.5, 30, 21], size: [4, 24, 6], r: 1, inset: 0.5, group: "drawer" },
    { kind: "cyl", at: [14, 66, 33], radius: 8, top: 10, h: 5, inset: 0.8, group: "bowl" },
    { kind: "sphere", at: [12, 63, 41], radius: 3.4, group: "bowl" },
    { kind: "sphere", at: [17, 68, 41], radius: 3.4, group: "bowl" },
  ],
  groups: { cab0: { move: [7, 0, 0] }, cab1: { move: [7, 0, 0] }, drawer: { move: [10, 0, 0] }, bowl: { move: [0, 0, 6] } },
  mark: "cab1",
};

export default figure;
