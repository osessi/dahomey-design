import type { Figure, Part } from "../types";

// A wheel stands across the bike: a tyre and its hub, seen from the visible side.
const wheel = (x: number): Part[] => [
  { kind: "cyl", axis: "y", at: [x, -2, 9], radius: 9, h: 4, inset: 1.4 },
  { kind: "cyl", axis: "y", at: [x, 2, 9], radius: 3, h: 0.8, inset: 0.4 },
];

const figure: Figure = {
  slug: "afrique-zemidjan",
  title: "Zémidjan",
  description: "Un zémidjan, la moto-taxi de Cotonou, son casque sur la selle et un ballot sur le porte-bagages : le casque se soulève.",
  category: "afrique",
  tags: ["zémidjan", "zem", "moto-taxi", "cotonou", "moto", "transport", "bénin"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -16, -2], size: [82, 32, 2], r: 3 },
    ...[-4, 14, 32, 50].map((x): Part => ({ kind: "line", points: [[x, 12, 0], [x + 10, 12, 0]] })),
    ...wheel(8),
    { kind: "box", at: [0, -4, 18], size: [10, 8, 1.6], r: 0.6, inset: 0.3 },
    { kind: "box", at: [1, -5, 19.6], size: [9, 10, 6], r: 2.5, group: "load" },
    { kind: "line", points: [[3, 5, 19.6], [3, 5, 25.6], [3, -5, 25.6]], group: "load" },
    { kind: "line", points: [[8, 5, 19.6], [8, 5, 25.6], [8, -5, 25.6]], group: "load" },
    { kind: "box", at: [20, -4, 5], size: [13, 8, 10], r: 2 },
    { kind: "line", points: [[8, 0, 9], [21, 0, 16]], strong: true },
    { kind: "box", at: [10, -5, 17], size: [17, 10, 4], r: 2 },
    { kind: "slab", points: [[27, -5], [40, -4], [42, 0], [40, 4], [27, 5]], z: 16, h: 7, top: 0.9, r: 2.5, tone: "accent" },
    ...wheel(56),
    { kind: "cyl", axis: "x", at: [2, 4.5, 8], radius: 1.6, h: 22, inset: 0.3 },
    { kind: "line", points: [[56, 3, 9], [49, 3, 31]], strong: true },
    { kind: "line", points: [[42, 0, 20], [48, 0, 29]], strong: true },
    { kind: "cyl", axis: "x", at: [49, 0, 26], radius: 3.2, h: 3, inset: 0.6 },
    { kind: "line", points: [[46, -11, 34], [49, 0, 32], [46, 11, 34]], strong: true },
    { kind: "cyl", at: [17, 0, 21], radius: 5.5, top: 2, h: 7, rings: [[3, 5.2], [5.5, 4]], inset: 0.6, group: "helmet" },
    { kind: "box", at: [21, -3, 21], size: [3, 6, 2], r: 0.8, inset: 0.3, group: "helmet" },
  ],
  groups: { helmet: { move: [0, 0, 9] }, load: { move: [-3, 0, 6] } },
  mark: "helmet",
};

export default figure;
