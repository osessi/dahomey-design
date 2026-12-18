import type { Figure, Part } from "../types";

// Hexagonal pencils in a cup: [x, y, length, accent].
const pencils: [number, number, number, boolean][] = [
  [-4, -4, 30, false],
  [4, -5, 26, false],
  [-5, 4, 22, false],
  [3, 3, 34, true],
];

const hex = (cx: number, cy: number, r: number): [number, number][] =>
  Array.from({ length: 6 }, (_, k): [number, number] => [cx + r * Math.cos((k * Math.PI) / 3), cy + r * Math.sin((k * Math.PI) / 3)]);

const figure: Figure = {
  slug: "education-pencil-cup",
  title: "Pot à crayons",
  description: "Un pot de crayons taillés, une gomme et un taille-crayon : le crayon sous le pointeur sort du pot.",
  category: "education",
  tags: ["crayon", "pot", "fournitures", "dessin", "écriture", "école", "éducation"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -24, -2], size: [54, 52, 2], r: 4 },
    { kind: "cyl", at: [0, 0, 0], radius: 11, h: 22, inset: 1.2 },
    { kind: "panel", face: "z", at: 22, rect: [-10, -10, 10, 10], r: 10, plate: true },
    ...pencils.flatMap(([x, y, L, accent], i): Part[] => [
      { kind: "slab", points: hex(x, y, 2.4), z: 20, h: L - 14, r: 0.3, group: `p${i}`, tone: accent ? "accent" : "base" },
      { kind: "cyl", at: [x, y, 6 + L], radius: 2.2, top: 0.3, h: 6, inset: 0.2, group: `p${i}` },
    ]),
    { kind: "box", at: [16, -12, 0], size: [10, 6, 5], r: 1.5, group: "eraser" },
    { kind: "box", at: [17, 4, 0], size: [6, 5, 5], r: 1 },
  ],
  groups: { p3: { move: [0, 0, 10] }, p0: { move: [0, 0, 10] }, p1: { move: [0, 0, 10] }, p2: { move: [0, 0, 10] }, eraser: { move: [0, 0, 4] } },
  mark: "p3",
};

export default figure;
