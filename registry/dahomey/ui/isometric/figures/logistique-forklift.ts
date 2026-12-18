import type { Figure, Part } from "../types";

const wheel = (x: number, y: number, r = 5): Part => ({ kind: "cyl", axis: "y", at: [x, y, r], radius: r, h: 3.5, inset: 1 });
const post = (x: number, y: number): Part => ({ kind: "line", points: [[x, y, 15], [x, y, 40]], strong: true });

const figure: Figure = {
  slug: "logistique-forklift",
  title: "Chariot élévateur",
  description: "Un chariot élévateur chargé d'une palette : la charge monte le long du mât sous le pointeur.",
  category: "logistique",
  tags: ["chariot élévateur", "fenwick", "palette", "manutention", "entrepôt", "levage"],
  pro: false,
  parts: [
    wheel(5, -3.5, 6),
    wheel(26, -3.5),
    { kind: "box", at: [-6, 1, 4], size: [7, 20, 16], r: 3 },
    { kind: "box", at: [0, 0, 4], size: [32, 22, 11], r: 2 },
    post(2, 1),
    post(24, 1),
    { kind: "box", at: [5, 6, 15], size: [9, 10, 4], r: 1.5 },
    { kind: "box", at: [3, 6, 15], size: [3, 10, 13], r: 1.2 },
    { kind: "line", points: [[22, 11, 15], [18, 11, 24]], strong: true },
    { kind: "cyl", at: [18, 11, 24], radius: 3, h: 0.8, inset: 0.3 },
    post(2, 21),
    post(24, 21),
    { kind: "box", at: [1, 0, 40], size: [25, 22, 2], r: 1.5, inset: 0.5 },
    { kind: "sphere", at: [8, 11, 44], radius: 1.8, group: "beacon" },
    { kind: "box", at: [33, 3, 3], size: [3, 3, 46], r: 1 },
    { kind: "box", at: [33, 16, 3], size: [3, 3, 46], r: 1 },
    { kind: "box", at: [33, 3, 46], size: [3, 16, 3], r: 1 },
    { kind: "box", at: [36, 2, 5], size: [2, 18, 13], r: 0.8, inset: 0.4, group: "load" },
    { kind: "box", at: [38, 4, 5], size: [22, 3, 1.5], r: 0.4, inset: 0.3, group: "load" },
    { kind: "box", at: [38, 15, 5], size: [22, 3, 1.5], r: 0.4, inset: 0.3, group: "load" },
    ...[39, 48, 56].map((x): Part => ({ kind: "box", at: [x, 0, 6.5], size: [4, 22, 3], r: 0.6, inset: 0.4, group: "load" })),
    { kind: "box", at: [38, 0, 9.5], size: [22, 22, 1.5], r: 0.6, inset: 0.4, group: "load" },
    { kind: "box", at: [40, 2, 11], size: [18, 18, 14], r: 1, group: "load", tone: "accent" },
    { kind: "line", points: [[49, 2, 25], [49, 20, 25]], group: "load" },
    wheel(5, 22, 6),
    wheel(26, 22),
  ],
  groups: { load: { move: [0, 0, 16] }, beacon: { move: [0, 0, 4] } },
  mark: "load",
};

export default figure;
