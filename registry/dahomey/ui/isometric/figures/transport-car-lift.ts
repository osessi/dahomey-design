import type { Figure, Part } from "../types";

// A two-post lift in a garage bay: the car sits on the arms, raised off the floor;
// a spare tyre leans in front.
const wheel = (x: number, y: number): Part[] => [
  { kind: "cyl", axis: "y", at: [x, y, 21], radius: 6.5, h: 4, inset: 1, group: "car" },
  { kind: "cyl", axis: "y", at: [x, y + 4, 21], radius: 2.8, h: 0.6, inset: 0.4, group: "car" },
];
const post = (y: number): Part[] => [
  { kind: "box", at: [34, y - 1, 0], size: [8, 8, 2], r: 1, inset: 0.3 },
  { kind: "box", at: [35, y, 2], size: [6, 6, 56], r: 1.2, inset: 0.4 },
];

const figure: Figure = {
  slug: "transport-car-lift",
  title: "Pont élévateur",
  description: "Une voiture levée sur un pont à deux colonnes, une roue de secours devant : la voiture monte, la roue roule vers l'atelier.",
  category: "transport",
  tags: ["garage", "mécanique", "pont élévateur", "révision", "voiture", "atelier", "réparation"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -20, -2], size: [108, 82, 2], r: 4 },
    ...post(-14),
    { kind: "box", at: [6, -8, 13], size: [64, 3, 2.5], r: 1, group: "car" },
    ...wheel(16, -1),
    ...wheel(58, -1),
    { kind: "box", at: [0, 0, 18], size: [76, 34, 14], r: 6, group: "car" },
    { kind: "extrude", axis: "y", from: 2, to: 32, profile: [[14, 32], [58, 32], [50, 46], [22, 46]], r: 3, group: "car" },
    { kind: "line", closed: true, points: [[20, 32.1, 34], [35, 32.1, 34], [35, 32.1, 44], [24, 32.1, 44]], group: "car" },
    { kind: "line", closed: true, points: [[38, 32.1, 34], [55, 32.1, 34], [48, 32.1, 44], [38, 32.1, 44]], group: "car" },
    { kind: "panel", face: "x", at: 76, rect: [4, 22, 10, 26], r: 1.5, plate: true, group: "car" },
    { kind: "panel", face: "x", at: 76, rect: [24, 22, 30, 26], r: 1.5, plate: true, group: "car" },
    ...wheel(16, 31),
    ...wheel(58, 31),
    { kind: "box", at: [6, 39, 13], size: [64, 3, 2.5], r: 1, group: "car", tone: "accent" },
    ...post(42),
    { kind: "cyl", axis: "y", at: [86, 46, 9], radius: 9, h: 5, inset: 1.2, group: "tyre" },
    { kind: "cyl", axis: "y", at: [86, 51, 9], radius: 4, h: 0.6, inset: 0.4, group: "tyre" },
  ],
  groups: { car: { move: [0, 0, 8] }, tyre: { move: [-6, 4, 0] } },
  mark: "car",
};

export default figure;
