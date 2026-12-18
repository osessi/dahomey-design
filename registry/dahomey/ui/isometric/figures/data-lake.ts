import type { Figure, Part, Vec3 } from "../types";

// A basin cut open on its two near faces: strata below, raw data of every shape on the surface,
// and three feeds pouring in from the back wall.
const W = 100;
const D = 80;
const H = 30;
const ripple = (x: number, y: number, r: number): Vec3[] => Array.from({ length: 9 }, (_, k): Vec3 => {
  const a = Math.PI * (0.15 + (0.7 * k) / 8);
  return [x + r * Math.cos(a), y + r * Math.sin(a), H + 0.1];
});

const figure: Figure = {
  slug: "data-lake",
  title: "Lac de données",
  description: "Un bassin en coupe, ses strates et ses données brutes à la surface : la donnée sous le pointeur remonte.",
  category: "donnees",
  tags: ["data lake", "lac", "données brutes", "stockage", "big data", "analytique"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -4, H], size: [W + 4, 4, 14], r: 1.5 },
    ...[22, 50, 78].map((x): Part => ({ kind: "cyl", axis: "y", at: [x, -4, H + 8], radius: 3.4, h: 7, inset: 0.8 })),
    ...[22, 50, 78].map((x, k): Part => ({ kind: "line", points: [[x, 3, H + 6], [x, 6, H + 1]], strong: k === 1 })),
    { kind: "box", at: [0, 0, 0], size: [W, D, H], r: 4 },
    ...[10, 20].map((z): Part => ({ kind: "line", points: [[W, 3, z], [W, D, z], [3, D, z]] })),
    { kind: "dots", points: [[W, 14, 5], [W, 32, 4], [W, 54, 6], [W, 70, 15], [W, 22, 15], [44, D, 5], [24, D, 15], [70, D, 14], [12, D, 24], [W, 46, 25]], size: 1.1, level: "off" },
    { kind: "panel", face: "z", at: H, rect: [3, 3, W - 3, D - 3], r: 2.5, plate: true },
    { kind: "line", points: ripple(26, 22, 12) },
    { kind: "line", points: ripple(70, 54, 14) },
    { kind: "line", points: ripple(36, 62, 9) },
    { kind: "box", at: [18, 14, H], size: [16, 16, 14], r: 2.5, group: "cube" },
    { kind: "cyl", at: [70, 24, H], radius: 9, h: 10, group: "drum" },
    { kind: "slab", points: [[40, 40], [62, 34], [68, 52], [46, 58]], z: H, h: 1.6, r: 1.5, group: "doc" },
    { kind: "line", points: [[47, 43, H + 1.7], [60, 39.5, H + 1.7]], group: "doc" },
    { kind: "line", points: [[49, 48, H + 1.7], [62, 44.5, H + 1.7]], group: "doc" },
    { kind: "line", points: [[51, 53, H + 1.7], [58, 51, H + 1.7]], group: "doc" },
    { kind: "sphere", at: [28, 64, H + 7], radius: 7, group: "ball", tone: "accent" },
  ],
  groups: { cube: { move: [0, 0, 10] }, drum: { move: [0, 0, 10] }, doc: { move: [0, 0, 8] }, ball: { move: [0, 0, 12] } },
  mark: "ball",
};

export default figure;
