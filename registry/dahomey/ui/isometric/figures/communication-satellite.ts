import type { Figure, Part } from "../types";

// A communications satellite: its body, two solar wings along y, a dish on its +x face and a mast.
const wing = (y0: number, g: string): Part[] => [
  { kind: "box", at: [-4, y0, 18], size: [28, 40, 1.4], r: 1, inset: 0.4, group: g },
  ...[1, 2, 3].map((k): Part => ({ kind: "line", points: [[-4 + k * 7, y0 + 1, 19.5], [-4 + k * 7, y0 + 39, 19.5]], group: g })),
  ...[1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [[-3, y0 + k * 8, 19.5], [23, y0 + k * 8, 19.5]], group: g })),
];

const figure: Figure = {
  slug: "communication-satellite",
  title: "Satellite de télécommunication",
  description: "Un satellite et ses deux ailes solaires : l'aile sous le pointeur se déploie, l'antenne parabolique s'avance.",
  category: "communication",
  tags: ["satellite", "orbite", "antenne", "télécommunication", "espace", "signal"],
  pro: false,
  parts: [
    ...wing(-50, "left"),
    { kind: "line", points: [[10, -10, 19], [10, -2, 19]], strong: true },
    { kind: "box", at: [0, -10, 4], size: [20, 20, 30], r: 2, tone: "accent" },
    { kind: "panel", face: "y", at: 10, rect: [4, 8, 16, 30], r: 1 },
    { kind: "line", points: [[10, 0, 34], [10, 0, 46]], strong: true },
    { kind: "dots", points: [[10, 0, 47]], size: 1.6 },
    { kind: "cyl", axis: "x", at: [20, 0, 20], radius: 2, h: 4, group: "dish" },
    { kind: "cyl", axis: "x", at: [24, 0, 20], radius: 3, top: 13, h: 6, inset: 1.4, group: "dish" },
    { kind: "line", points: [[30, 0, 20], [36, 0, 20]], strong: true, group: "dish" },
    { kind: "line", points: [[10, 10, 19], [10, 12, 19]], strong: true },
    ...wing(12, "right"),
  ],
  groups: { left: { move: [0, -8, 0] }, right: { move: [0, 8, 0] }, dish: { move: [8, 0, 0] } },
  mark: "dish",
};

export default figure;
