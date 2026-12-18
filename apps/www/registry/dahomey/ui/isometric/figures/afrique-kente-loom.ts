import type { Figure, Part, Vec3 } from "../types";

// The narrow warp runs from the cloth beam out to the drag stone in front.
const warp: Part[] = [-3, -1.5, 0, 1.5, 3].map((dy): Part => ({ kind: "line", points: [[22, 20 + dy, 22], [86, 20 + dy * 1.6, 6]] }));

// The woven strip, rolled on the beam and laid out beside the loom in blocks of pattern.
const strip: Part[] = [0, 1, 2, 3, 4].map((k): Part => ({
  kind: "box",
  at: [6 + k * 12, 44, 0],
  size: [11, 10, 1.6],
  r: 0.6,
  inset: 0.4,
  group: "cloth",
  tone: k % 2 === 1 ? "accent" : "base",
}));

const post = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.3, h: 48, inset: 0.3 });

const figure: Figure = {
  slug: "afrique-kente-loom",
  title: "Métier à tisser le kente",
  description: "Un métier à bandes étroites pour le kente, sa chaîne tendue et sa bande tissée : les lisses montent, la navette passe.",
  category: "afrique",
  tags: ["kente", "tissage", "métier à tisser", "bande étroite", "textile", "ghana", "artisanat"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, 12, 0], size: [9, 16, 9], r: 1.5 },
    post(0, 6),
    post(30, 6),
    { kind: "line", points: [[0, 6, 48], [30, 6, 48]], strong: true },
    { kind: "line", points: [[18, 6, 48], [18, 34, 48]], strong: true },
    { kind: "line", points: [[18, 20, 42], [14, 13, 40]] },
    { kind: "line", points: [[18, 20, 42], [14, 27, 40]] },
    { kind: "cyl", axis: "y", at: [8, 12, 22], radius: 2, h: 16, inset: 0.3 },
    { kind: "cyl", axis: "y", at: [18, 18, 44], radius: 2.2, h: 4, inset: 0.4 },
    { kind: "box", at: [10, 14, 0], size: [10, 4, 1.6], r: 0.6, inset: 0.3 },
    { kind: "box", at: [10, 22, 0], size: [10, 4, 1.6], r: 0.6, inset: 0.3 },
    { kind: "line", points: [[14, 13, 40], [14, 13, 28]], group: "heddles" },
    { kind: "line", points: [[14, 27, 40], [14, 27, 28]], group: "heddles" },
    { kind: "box", at: [13, 13, 38], size: [2, 14, 2], r: 0.6, inset: 0.2, group: "heddles" },
    { kind: "box", at: [13, 13, 28], size: [2, 14, 2], r: 0.6, inset: 0.2, group: "heddles" },
    ...warp,
    { kind: "box", at: [86, 14, 0], size: [10, 12, 7], r: 3 },
    { kind: "slab", points: [[30, 18], [38, 18], [40, 20], [38, 22], [30, 22]], z: 19, h: 2, r: 1, group: "shuttle", tone: "accent" },
    post(0, 34),
    post(30, 34),
    { kind: "line", points: [[0, 34, 48], [30, 34, 48]], strong: true },
    { kind: "line", points: [[0, 6, 48], [0, 34, 48]], strong: true },
    { kind: "line", points: [[30, 6, 48], [30, 34, 48]], strong: true },
    ...strip,
  ],
  groups: { heddles: { move: [0, 0, 5] }, shuttle: { move: [0, -8, 0] }, cloth: { move: [0, 0, 4] } },
  mark: "shuttle",
};

export default figure;
