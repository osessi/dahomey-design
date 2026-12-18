import type { Figure, Part } from "../types";

const drawer = (i: number): Part[] => [
  { kind: "box", at: [20, 2, 3 + i * 10], size: [5, 46, 9], r: 1, inset: 0.5, group: `d${i}`, tone: i === 1 ? "accent" : "base" },
  { kind: "line", points: [[25, 20, 7.5 + i * 10], [25, 30, 7.5 + i * 10]], strong: true, group: `d${i}` },
];

const figure: Figure = {
  slug: "maison-wardrobe",
  title: "Armoire et commode",
  description: "Une armoire à deux portes posée sur ses tiroirs : le tiroir sous le pointeur s'ouvre, la boîte du dessus se lève.",
  category: "maison",
  tags: ["armoire", "commode", "tiroir", "rangement", "chambre", "vêtements", "meuble"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [24, 50, 76], r: 1.5 },
    { kind: "panel", face: "x", at: 24, rect: [2, 34, 24.5, 74], r: 1 },
    { kind: "panel", face: "x", at: 24, rect: [25.5, 34, 48, 74], r: 1 },
    { kind: "line", points: [[24, 22, 50], [24, 22, 58]], strong: true },
    { kind: "line", points: [[24, 28, 50], [24, 28, 58]], strong: true },
    ...drawer(2),
    ...drawer(1),
    ...drawer(0),
    { kind: "box", at: [4, 8, 76], size: [16, 20, 9], r: 2, group: "box" },
    { kind: "box", at: [3.5, 7.5, 83], size: [17, 21, 3], r: 2, group: "box" },
  ],
  groups: { d0: { move: [10, 0, 0] }, d1: { move: [10, 0, 0] }, d2: { move: [10, 0, 0] }, box: { move: [0, 0, 7] } },
  mark: "d1",
};

export default figure;
