import type { Figure, Part } from "../types";

const post = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 6], size: [2.5, 2.5, 46], r: 0.8, inset: 0.4 });

const figure: Figure = {
  slug: "industrie-3d-printer",
  title: "Imprimante 3D",
  description: "Une imprimante 3D en pleine impression : la tête file sur son axe, la pièce imprimée se détache du plateau.",
  category: "industrie",
  tags: ["impression 3d", "fabrication additive", "prototype", "fablab", "maker", "filament"],
  pro: false,
  parts: [
    { kind: "cyl", axis: "x", at: [-10, 18, 40], radius: 8, h: 5, inset: 1.5, group: "spool" },
    { kind: "cyl", axis: "x", at: [-11, 18, 40], radius: 2.5, h: 7, inset: 0.6, group: "spool" },
    { kind: "box", at: [0, 0, 0], size: [42, 38, 6], r: 1.5 },
    post(0, 0),
    post(39.5, 0),
    post(0, 35.5),
    { kind: "box", at: [6, 6, 8], size: [30, 26, 2], r: 1, inset: 0.6 },
    { kind: "cyl", at: [21, 19, 10], radius: 7, top: 5, h: 14, rings: [[5, 7.6], [10, 7]], inset: 1, group: "print", tone: "accent" },
    { kind: "line", points: [[-5, 18, 40], [4, 30, 38]], ends: ["spool", "head"] },
    { kind: "box", at: [1, 1, 36], size: [40, 3, 3], r: 1, inset: 0.4 },
    { kind: "box", at: [1, 34, 36], size: [40, 3, 3], r: 1, inset: 0.4 },
    { kind: "box", at: [18, 2, 36], size: [4, 34, 3], r: 1, inset: 0.4, group: "head" },
    { kind: "box", at: [15, 14, 28], size: [10, 10, 10], r: 1.5, group: "head" },
    { kind: "cyl", at: [20, 19, 25], radius: 0.4, top: 2.2, h: 3, inset: 0.3, group: "head" },
    { kind: "box", at: [0, 0, 52], size: [42, 38, 2], r: 1, inset: 0.5 },
    post(39.5, 35.5),
    { kind: "panel", face: "x", at: 42, rect: [24, 1, 34, 5], r: 0.8, plate: true, strong: true },
  ],
  groups: { head: { move: [0, -9, 0] }, print: { move: [0, 0, 8] }, spool: { move: [0, 0, 5] } },
  mark: "print",
};

export default figure;
