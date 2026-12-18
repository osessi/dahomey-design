import type { Figure, Part, Vec3 } from "../types";

const S = 6;
const mast: Part[] = [
  ...[[0, 0], [S, 0], [0, S], [S, S]].map(([x, y]): Part => ({ kind: "line", points: [[x, y, 4], [x, y, 70]], strong: true })),
  ...Array.from({ length: 7 }, (_, k): Part => ({ kind: "line", points: [[S, 0, 4 + k * 9.4], [S, S, 4 + (k + 1) * 9.4]] })),
  ...Array.from({ length: 7 }, (_, k): Part => ({ kind: "line", points: [[0, S, 4 + k * 9.4], [S, S, 4 + (k + 1) * 9.4]] })),
];
const jib: Vec3[] = Array.from({ length: 9 }, (_, k): Vec3 => [8 + k * 8, k % 2 ? 1 : 5, k % 2 ? 76 : 80]);
const cable = (x: number, y: number): Part => ({ kind: "line", points: [[x, y, 74], [x, y, 18]], ends: ["trolley", "load"] });

const figure: Figure = {
  slug: "industrie-tower-crane",
  title: "Grue à tour",
  description: "Une grue de chantier : le chariot roule le long de la flèche, la palette de briques monte au bout des câbles.",
  category: "industrie",
  tags: ["grue", "chantier", "construction", "btp", "levage", "flèche"],
  pro: false,
  parts: [
    { kind: "box", at: [-7, -7, 0], size: [20, 20, 4], r: 1.5 },
    ...mast,
    { kind: "box", at: [-30, 0, 74], size: [30, 6, 3], r: 1, inset: 0.5 },
    { kind: "box", at: [-28, -1, 66], size: [9, 8, 8], r: 1 },
    { kind: "box", at: [-1, -1, 70], size: [8, 8, 7], r: 1.5 },
    { kind: "panel", face: "x", at: 7, rect: [0, 72, 6, 76], r: 0.8, plate: true },
    { kind: "line", points: [[3, 3, 77], [3, 3, 92]], strong: true },
    { kind: "line", points: [[3, 3, 92], [74, 3, 80]] },
    { kind: "line", points: [[3, 3, 92], [-28, 3, 77]] },
    { kind: "line", points: [[6, 1, 76], [76, 1, 76]], strong: true },
    { kind: "line", points: [[6, 5, 76], [76, 5, 76]], strong: true },
    { kind: "line", points: [[6, 3, 80], [76, 3, 80]], strong: true },
    { kind: "line", points: jib },
    { kind: "box", at: [26, 20, 0], size: [20, 14, 9], r: 0.8 },
    { kind: "box", at: [30, -6, 10], size: [16, 16, 2], r: 0.6, inset: 0.4, group: "load" },
    { kind: "box", at: [31, -5, 12], size: [14, 14, 9], r: 0.6, group: "load", tone: "accent" },
    ...[15, 18].map((z): Part => ({ kind: "line", points: [[45, -5, z], [45, 9, z]], group: "load" })),
    cable(33, -3),
    cable(43, 7),
    { kind: "box", at: [34, -1, 73], size: [8, 8, 3], r: 1, group: "trolley" },
  ],
  groups: { load: { move: [0, 0, 22] }, trolley: { move: [14, 0, 0] } },
  mark: "load",
};

export default figure;
