import type { Figure, Part, Vec3 } from "../types";

// A city bicycle along x, in the plane y = 0: wheels, frame, saddle, handlebar and a front basket.
const circle = (cx: number, cz: number, r: number, y = 0): Vec3[] => Array.from({ length: 36 }, (_, k): Vec3 => [cx + r * Math.cos((k / 36) * Math.PI * 2), y, cz + r * Math.sin((k / 36) * Math.PI * 2)]);
const wheel = (cx: number): Part[] => [
  { kind: "line", closed: true, points: circle(cx, 16, 16), strong: true },
  { kind: "line", closed: true, points: circle(cx, 16, 13.4) },
  ...[0, 1, 2, 3].map((k): Part => {
    const a = (k * Math.PI) / 4;
    return { kind: "line", points: [[cx - 13 * Math.cos(a), 0, 16 - 13 * Math.sin(a)], [cx + 13 * Math.cos(a), 0, 16 + 13 * Math.sin(a)]] };
  }),
];

const figure: Figure = {
  slug: "transport-bicycle",
  title: "Vélo de ville",
  description: "Un vélo de ville, sa selle et son panier : le panier se soulève du guidon, la selle monte d'un cran.",
  category: "transport",
  tags: ["vélo", "bicyclette", "mobilité douce", "piste cyclable", "trajet", "deux-roues"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -14, -2], size: [108, 28, 2], r: 3 },
    ...wheel(0),
    ...wheel(62),
    { kind: "line", points: [[0, 0, 16], [26, 0, 16], [20, 0, 40], [0, 0, 16]], strong: true },
    { kind: "line", points: [[26, 0, 16], [52, 0, 38], [20, 0, 38]], strong: true },
    { kind: "line", points: [[62, 0, 16], [53, 0, 44]], strong: true },
    { kind: "cyl", axis: "y", at: [26, -3, 16], radius: 4, h: 6, inset: 0.8 },
    { kind: "line", points: [[26, -5, 16], [30, -5, 9]] },
    { kind: "box", at: [27, 5, 8], size: [7, 3, 1.4], r: 0.6, inset: 0.3 },
    { kind: "line", points: [[20, 0, 38], [19, 0, 44]], strong: true, group: "seat" },
    { kind: "box", at: [10, -4, 44], size: [16, 8, 3], r: 2.5, group: "seat" },
    { kind: "line", points: [[53, -10, 46], [53, 10, 46]], strong: true },
    { kind: "line", points: [[53, -10, 46], [49, -12, 47]], strong: true },
    { kind: "line", points: [[53, 10, 46], [49, 12, 47]], strong: true },
    { kind: "box", at: [56, -8, 36], size: [16, 16, 11], r: 2, group: "basket", tone: "accent" },
    ...[0, 1].map((k): Part => ({ kind: "line", points: [[72, -6, 40 + k * 4], [72, 6, 40 + k * 4]], group: "basket" })),
  ],
  groups: { basket: { move: [0, 0, 10] }, seat: { move: [0, 0, 6] } },
  mark: "basket",
};

export default figure;
