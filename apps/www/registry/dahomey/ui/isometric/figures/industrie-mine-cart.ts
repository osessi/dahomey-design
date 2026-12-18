import type { Figure, Part } from "../types";

const cart = (x: number, group: string, accent = false): Part[] => [
  { kind: "cyl", axis: "y", at: [x + 5, 0.5, 3.5], radius: 3.5, h: 2, inset: 0.6, group },
  { kind: "cyl", axis: "y", at: [x + 19, 0.5, 3.5], radius: 3.5, h: 2, inset: 0.6, group },
  { kind: "slab", points: [[x, 1], [x + 24, 1], [x + 24, 19], [x, 19]], z: 4, h: 12, top: 1.18, r: 1.5, group },
  { kind: "panel", face: "z", at: 16, rect: [x - 0.6, 0.4, x + 24.6, 19.6], r: 1.2, plate: true, group },
  { kind: "sphere", at: [x + 7, 8, 17], radius: 3.4, group },
  { kind: "sphere", at: [x + 15, 7, 17.5], radius: 3.8, group, ...(accent ? { tone: "accent" as const } : {}) },
  { kind: "sphere", at: [x + 11, 13, 18], radius: 3.6, group },
  { kind: "sphere", at: [x + 18, 13, 17], radius: 2.8, group },
  { kind: "cyl", axis: "y", at: [x + 5, 18.5, 3.5], radius: 3.5, h: 2, inset: 0.6, group },
  { kind: "cyl", axis: "y", at: [x + 19, 18.5, 3.5], radius: 3.5, h: 2, inset: 0.6, group },
];

const figure: Figure = {
  slug: "industrie-mine-cart",
  title: "Wagonnets de mine",
  description: "Deux wagonnets chargés de minerai sur leurs rails : le wagonnet sous le pointeur roule, l'autre suit.",
  category: "industrie",
  tags: ["mine", "wagonnet", "minerai", "rails", "extraction", "carrière", "or"],
  pro: false,
  parts: [
    ...Array.from({ length: 10 }, (_, k): Part => ({ kind: "box", at: [-6 + k * 9, -3, -1.5], size: [4, 26, 1.5], r: 0.5, inset: 0.3 })),
    { kind: "line", points: [[-8, 1.5, 0], [84, 1.5, 0]], strong: true },
    ...cart(0, "a"),
    { kind: "line", points: [[24, 10, 6], [32, 10, 6]], strong: true },
    ...cart(32, "b", true),
    { kind: "line", points: [[-8, 19.5, 0], [84, 19.5, 0]], strong: true },
  ],
  groups: { a: { move: [10, 0, 0] }, b: { move: [10, 0, 0] } },
  mark: "b",
  spread: 0.8,
};

export default figure;
