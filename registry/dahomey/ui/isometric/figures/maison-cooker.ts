import type { Figure, Part } from "../types";

const burner = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 36], radius: 4.5, h: 1, inset: 0.8 });

const figure: Figure = {
  slug: "maison-cooker",
  title: "Cuisinière à gaz",
  description: "Une cuisinière à quatre feux, sa marmite et sa bouilloire : le couvercle se soulève, la bouilloire se lève.",
  category: "maison",
  tags: ["cuisinière", "gazinière", "four", "marmite", "bouilloire", "cuisine", "repas"],
  pro: false,
  parts: [
    { kind: "box", at: [-2, 0, 36], size: [3, 52, 14], r: 1 },
    { kind: "box", at: [0, 0, 0], size: [32, 52, 36], r: 1.5 },
    { kind: "panel", face: "x", at: 32, rect: [3, 4, 49, 26], r: 1.5, plate: true },
    { kind: "panel", face: "x", at: 32, rect: [8, 9, 44, 21], r: 1 },
    { kind: "line", points: [[32, 10, 24], [32, 42, 24]], strong: true },
    { kind: "dots", points: [8, 18, 34, 44].map((y): [number, number, number] => [32, y, 31]), size: 1.6 },
    burner(10, 12),
    burner(10, 38),
    burner(23, 12),
    burner(23, 38),
    { kind: "cyl", at: [10, 38, 37], radius: 7, top: 6, h: 10, inset: 0.6, group: "kettle" },
    { kind: "line", points: [[13, 33, 44], [18, 31, 49]], strong: true, group: "kettle" },
    { kind: "line", points: [[6, 38, 47], [10, 38, 52], [14, 38, 47]], strong: true, group: "kettle" },
    { kind: "cyl", at: [22, 13, 37], radius: 9, h: 11, inset: 0.8 },
    { kind: "cyl", at: [22, 13, 48], radius: 9.6, top: 4, h: 3, inset: 0.5, group: "lid", tone: "accent" },
    { kind: "cyl", at: [22, 13, 51], radius: 1.5, h: 2, inset: 0.3, group: "lid" },
  ],
  groups: { lid: { move: [0, 0, 8] }, kettle: { move: [0, 0, 7] } },
  mark: "lid",
};

export default figure;
