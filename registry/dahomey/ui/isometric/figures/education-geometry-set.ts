import type { Figure, Part } from "../types";

// A geometry set on the exercise book: set square, protractor, ruler and a compass.
const half = (cx: number, cy: number, R: number): [number, number][] =>
  Array.from({ length: 13 }, (_, k): [number, number] => [cx + R * Math.sin((k / 12) * Math.PI), cy - R * Math.cos((k / 12) * Math.PI)]);

const figure: Figure = {
  slug: "education-geometry-set",
  title: "Trousse de géométrie",
  description: "Équerre, rapporteur, règle et compas sur un cahier : l'instrument sous le pointeur se soulève.",
  category: "education",
  tags: ["géométrie", "équerre", "rapporteur", "règle", "compas", "mathématiques", "éducation"],
  pro: false,
  parts: [
    { kind: "box", at: [-34, -36, -2], size: [72, 74, 2], r: 4 },
    { kind: "box", at: [-28, -30, 0], size: [56, 62, 1.6], r: 1 },
    { kind: "line", points: [[-28, 1, 1.7], [28, 1, 1.7]] },
    { kind: "slab", points: [[-22, -24], [-22, 2], [4, -24]], z: 1.6, h: 1.4, r: 1, group: "square" },
    { kind: "slab", points: [[-18, -18], [-18, -6], [-6, -18]], z: 1.6, h: 1.45, r: 0.6, group: "square" },
    { kind: "slab", points: half(6, -6, 14), z: 1.6, h: 1.4, r: 0.8, group: "protractor", tone: "accent" },
    { kind: "slab", points: half(6, -6, 8), z: 1.6, h: 1.45, r: 0.6, group: "protractor" },
    ...Array.from({ length: 7 }, (_, k): Part => {
      const a = (k / 6) * Math.PI;
      return { kind: "line", points: [[6 + 11.5 * Math.sin(a), -6 - 11.5 * Math.cos(a), 3.1], [6 + 13.5 * Math.sin(a), -6 - 13.5 * Math.cos(a), 3.1]], group: "protractor" };
    }),
    { kind: "box", at: [-24, 10, 1.6], size: [44, 7, 1.4], r: 0.6, inset: 0.3, group: "ruler" },
    ...[-20, -14, -8, -2, 4, 10, 16].map((x): Part => ({ kind: "line", points: [[x, 10.5, 3.1], [x, 12.5, 3.1]], group: "ruler" })),
    { kind: "line", points: [[-8, 26, 1.6], [-2, 22, 20], [4, 26, 1.6]], strong: true, group: "compass" },
    { kind: "cyl", at: [-2, 22, 20], radius: 1.4, h: 4, inset: 0.2, group: "compass" },
  ],
  groups: { protractor: { move: [0, 0, 6] }, square: { move: [0, 0, 6] }, ruler: { move: [0, 0, 6] }, compass: { move: [0, 0, 5] } },
  mark: "protractor",
};

export default figure;
