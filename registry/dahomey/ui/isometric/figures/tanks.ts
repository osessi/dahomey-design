import type { Figure, Part } from "../types";

function tank(x: number, y: number, group: string, tone: "base" | "accent"): Part[] {
  const ladder = (dy: number): Part => ({ kind: "line", points: [[x + 14.6 * 0.71, y + 14.6 * 0.71 + dy, 0], [x + 14.6 * 0.71, y + 14.6 * 0.71 + dy, 40]] });
  return [
    { kind: "cyl", at: [x, y, 0], radius: 14, h: 40, inset: 1.2, tone },
    ladder(-2),
    ladder(2),
    ...[8, 16, 24, 32].map((z): Part => ({ kind: "line", points: [[x + 10.4, y + 8.3, z], [x + 10.4, y + 12.3, z]] })),
    { kind: "cyl", at: [x, y, 40], radius: 14, top: 5, h: 7, inset: 0.8, group },
    { kind: "cyl", at: [x, y, 47], radius: 2.5, h: 3, inset: 0.5, group },
  ];
}

const figure: Figure = {
  slug: "tanks",
  title: "Cuves de stockage",
  description: "Deux cuves reliées par une conduite : le dôme de la cuve sous le pointeur se soulève.",
  category: "industrie",
  tags: ["cuve", "réservoir", "stockage", "raffinerie", "eau", "chimie", "industrie"],
  pro: false,
  parts: [
    { kind: "box", at: [-22, -22, -3], size: [86, 62, 3], r: 3 },
    ...tank(0, 0, "t0", "base"),
    { kind: "cyl", axis: "x", at: [10, 8, 10], radius: 2.5, h: 22 },
    ...tank(40, 14, "t1", "accent"),
  ],
  groups: { t0: { move: [0, 0, 9] }, t1: { move: [0, 0, 9] } },
  mark: "t1",
};

export default figure;
