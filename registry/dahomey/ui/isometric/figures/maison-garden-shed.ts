import type { Figure, Part } from "../types";

const pot = (x: number, y: number, R: number, g: string): Part[] => [
  { kind: "cyl", at: [x, y, 0], radius: R * 0.75, top: R, h: R * 1.2, inset: 0.5 },
  { kind: "sphere", at: [x, y, R * 1.2 + R * 0.8], radius: R * 0.9, group: g },
];

const figure: Figure = {
  slug: "maison-garden-shed",
  title: "Abri de jardin",
  description: "Un abri de jardin en planches et sa brouette : le toit se lève, la brouette avance, les pots fleurissent.",
  category: "maison",
  tags: ["abri", "cabane", "jardin", "brouette", "outils", "potager", "extérieur"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [82, 58, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [30, 40, 26], r: 1 },
    ...[8, 16, 24, 32].map((y): Part => ({ kind: "line", points: [[30, y, 0], [30, y, 26]] })),
    { kind: "panel", face: "x", at: 30, rect: [12, 0, 28, 21], r: 1, plate: true, strong: true },
    { kind: "dots", points: [[30, 25, 11]], size: 1.2 },
    { kind: "extrude", axis: "y", from: -3, to: 43, profile: [[-4, 25], [34, 25], [15, 39]], r: 1, ridges: [2], group: "roof", tone: "accent" },
    ...pot(40, -2, 4, "f0"),
    ...pot(48, 4, 3.4, "f1"),
    { kind: "slab", points: [[44, 18], [64, 18], [64, 34], [44, 34]], z: 6, h: 7, top: 1.25, r: 2, group: "barrow" },
    { kind: "line", points: [[44, 20, 9], [34, 18, 10]], strong: true, group: "barrow" },
    { kind: "line", points: [[44, 32, 9], [34, 34, 10]], strong: true, group: "barrow" },
    { kind: "line", points: [[48, 22, 6], [48, 22, 0]], group: "barrow" },
    { kind: "line", points: [[48, 30, 6], [48, 30, 0]], group: "barrow" },
    { kind: "cyl", axis: "y", at: [66, 24, 5], radius: 5, h: 2.5, group: "barrow" },
  ],
  groups: { roof: { move: [0, 0, 9] }, barrow: { move: [7, 0, 0] }, f0: { move: [0, 0, 4] }, f1: { move: [0, 0, 4] } },
  mark: "roof",
};

export default figure;
