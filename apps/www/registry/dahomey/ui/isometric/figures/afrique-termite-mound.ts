import type { Figure, Part } from "../types";

// A cathedral termite mound of the savanna: a broad base of fluted spires, an acacia beside it.
const spires: [number, number, number, number][] = [
  [-6, -8, 12, 50],
  [8, -6, 9, 40],
  [-10, 6, 8, 34],
  [4, 8, 10, 58],
  [14, 6, 6, 26],
];

const figure: Figure = {
  slug: "afrique-termite-mound",
  title: "Termitière",
  description: "Une termitière cathédrale de la savane et un acacia : la flèche sous le pointeur s'élève.",
  category: "afrique",
  tags: ["termitière", "savane", "termites", "sahel", "paysage", "nature", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "cyl", at: [-8, 4, -2], radius: 46, h: 2 },
    { kind: "line", points: [[-34, 18, 0], [-34, 18, 28]], strong: true },
    { kind: "line", points: [[-34, 18, 22], [-42, 12, 32]], strong: true },
    { kind: "line", points: [[-34, 18, 24], [-26, 12, 34]], strong: true },
    { kind: "cyl", at: [-34, 14, 32], radius: 14, top: 12, h: 3, inset: 0.6, group: "acacia" },
    { kind: "cyl", at: [0, 0, 0], radius: 22, top: 15, h: 12, rings: [[5, 20]], inset: 0.8 },
    ...spires.map(([x, y, r, h], i): Part => ({
      kind: "cyl",
      at: [x, y, 8],
      radius: r,
      top: 1.2,
      h,
      rings: [[h * 0.35, r * 0.82], [h * 0.7, r * 0.45]],
      inset: 0.5,
      group: `s${i}`,
      tone: i === 3 ? "accent" : "base",
    })),
  ],
  groups: { s3: { move: [0, 0, 6] }, s4: { move: [0, 0, 6] }, s0: { move: [0, 0, 6] }, s1: { move: [0, 0, 6] }, s2: { move: [0, 0, 6] }, acacia: { move: [0, 0, 3] } },
  mark: "s3",
};

export default figure;
