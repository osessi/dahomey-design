import type { Figure, Part } from "../types";

const silo = (x: number, y: number, h: number, group: string, accent = false): Part[] => [
  ...[[-6, -6], [6, -6], [-6, 6]].map(([dx, dy]): Part => ({ kind: "cyl", at: [x + dx, y + dy, 0], radius: 1, h: 18, inset: 0.3 })),
  { kind: "cyl", at: [x, y, 10], radius: 1.6, top: 10, h: 10, inset: 0.6 },
  { kind: "cyl", at: [x, y, 20], radius: 10, h, inset: 1, ...(accent ? { tone: "accent" as const } : {}) },
  ...[0.33, 0.66].map((t): Part => ({
    kind: "line",
    points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
      const a = -Math.PI / 4 + (k / 12) * Math.PI;
      return [x + 10 * Math.cos(a), y + 10 * Math.sin(a), 20 + h * t];
    }),
  })),
  { kind: "cyl", at: [x + 6, y + 6, 0], radius: 1, h: 18, inset: 0.3 },
  { kind: "cyl", at: [x, y, 20 + h], radius: 10.5, top: 2, h: 7, inset: 0.6, group },
  { kind: "cyl", at: [x, y, 27 + h], radius: 2, h: 2, inset: 0.4, group },
];

const figure: Figure = {
  slug: "industrie-silos",
  title: "Silos à grain",
  description: "Trois silos sur pieds reliés par une passerelle : le chapeau du silo sous le pointeur se soulève.",
  category: "industrie",
  tags: ["silo", "grain", "céréales", "maïs", "stockage", "agro-industrie", "trémie"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -16, -2], size: [84, 32, 2], r: 3 },
    ...silo(0, 0, 34, "a"),
    ...silo(26, 0, 40, "b", true),
    ...silo(52, 0, 30, "c"),
    { kind: "line", points: [[0, 0, 64], [26, 0, 70], [52, 0, 70], [52, 0, 60]], strong: true },
  ],
  groups: { a: { move: [0, 0, 7] }, b: { move: [0, 0, 8] }, c: { move: [0, 0, 7] } },
  mark: "b",
};

export default figure;
