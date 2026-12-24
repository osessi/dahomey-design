import type { Figure, Part } from "../types";

// A two-tier rack along y with three pairs of dumbbells, heavier toward the viewer,
// and a kettlebell on the floor in front.
const dumbbell = (x: number, y: number, z: number, plate: number, g: string, accent = false): Part[] => [
  { kind: "cyl", axis: "x", at: [x, y, z + plate], radius: plate, h: 3, inset: 0.5, group: g, tone: accent ? "accent" : "base" },
  { kind: "cyl", axis: "x", at: [x + 3, y, z + plate], radius: 1.1, h: 8, inset: 0.2, group: g },
  { kind: "cyl", axis: "x", at: [x + 11, y, z + plate], radius: plate, h: 3, inset: 0.5, group: g, tone: accent ? "accent" : "base" },
];
const post = (x: number, y: number, h: number): Part => ({ kind: "box", at: [x, y, 0], size: [3, 3, h], r: 1, inset: 0.4 });

const figure: Figure = {
  slug: "sante-dumbbell-rack",
  title: "Râtelier d'haltères",
  description: "Un râtelier de salle de sport, trois paires d'haltères et un kettlebell : l'haltère sous le pointeur se soulève.",
  category: "sante",
  tags: ["haltères", "salle de sport", "musculation", "fitness", "kettlebell", "sport", "entraînement"],
  pro: false,
  parts: [
    { kind: "box", at: [-8, -10, -2], size: [52, 84, 2], r: 4 },
    post(0, 0, 30),
    post(0, 60, 30),
    { kind: "box", at: [0, 0, 28], size: [16, 63, 3], r: 1.2 },
    ...dumbbell(1, 11, 31, 4, "a0"),
    ...dumbbell(1, 31, 31, 4.6, "a1"),
    ...dumbbell(1, 51, 31, 5.2, "a2"),
    post(16, 0, 18),
    post(16, 60, 18),
    { kind: "box", at: [16, 0, 16], size: [16, 63, 3], r: 1.2 },
    ...dumbbell(17, 11, 19, 5.6, "b0"),
    ...dumbbell(17, 31, 19, 6.2, "b1", true),
    ...dumbbell(17, 51, 19, 6.8, "b2"),
    { kind: "cyl", at: [42, 30, 0], radius: 5, top: 6, h: 2, inset: 0.4, group: "bell" },
    { kind: "sphere", at: [42, 30, 8], radius: 8, group: "bell" },
    { kind: "line", points: [[42, 24, 14], [42, 24, 20], [42, 36, 20], [42, 36, 14]], strong: true, group: "bell" },
  ],
  groups: {
    a0: { move: [0, 0, 7] },
    a1: { move: [0, 0, 7] },
    a2: { move: [0, 0, 7] },
    b0: { move: [6, 0, 6] },
    b1: { move: [6, 0, 6] },
    b2: { move: [6, 0, 6] },
    bell: { move: [0, 0, 6] },
  },
  mark: "b1",
};

export default figure;
