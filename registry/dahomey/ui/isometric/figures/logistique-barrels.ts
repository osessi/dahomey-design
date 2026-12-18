import type { Figure, Part } from "../types";

const R = 8;
const drum = (x: number, y: number, group: string, accent = false): Part[] => [
  { kind: "cyl", at: [x, y, 5.6], radius: R, h: 22, inset: 1.2, group, ...(accent ? { tone: "accent" as const } : {}) },
  ...[11, 19].map((dz): Part => ({
    kind: "line",
    points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
      const a = -Math.PI / 4 + (k / 12) * Math.PI;
      return [x + R * Math.cos(a), y + R * Math.sin(a), 5.6 + dz];
    }),
    group,
  })),
  { kind: "dots", points: [[x + 3, y - 2, 27.6]], size: 1.3, group },
];

const figure: Figure = {
  slug: "logistique-barrels",
  title: "Fûts sur palette",
  description: "Quatre fûts cerclés sur une palette et un cinquième couché : le fût couché roule, les autres se soulèvent.",
  category: "logistique",
  tags: ["fût", "baril", "palette", "huile", "liquide", "stockage", "entrepôt"],
  pro: false,
  parts: [
    ...[0, 18, 36].map((y): Part => ({ kind: "box", at: [0, y, 0], size: [40, 5, 4], r: 0.8, inset: 0.5 })),
    ...[0, 8.5, 17, 25.5, 34].map((x): Part => ({ kind: "box", at: [x, 0, 4], size: [6, 41, 1.6], r: 0.6, inset: 0.4 })),
    ...drum(10, 10, "a"),
    ...drum(30, 10, "b"),
    ...drum(10, 30, "c"),
    ...drum(30, 30, "d", true),
    { kind: "cyl", axis: "x", at: [46, 30, 8], radius: 8, h: 22, inset: 1.2, group: "roll" },
    ...[52, 62].map((x): Part => ({
      kind: "line",
      points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
        const a = -Math.PI / 4 + (k / 12) * Math.PI;
        return [x, 30 + 8 * Math.cos(a), 8 + 8 * Math.sin(a) * -1];
      }),
      group: "roll",
    })),
  ],
  groups: { a: { move: [0, 0, 6] }, b: { move: [0, 0, 6] }, c: { move: [0, 0, 6] }, d: { move: [0, 0, 8] }, roll: { move: [10, 0, 0] } },
  mark: "d",
};

export default figure;
