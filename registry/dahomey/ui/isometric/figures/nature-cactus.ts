import type { Figure } from "../types";

// A saguaro in the desert: the column, two arms on elbows, a flower on top, a pebble or two.
const figure: Figure = {
  slug: "nature-cactus",
  title: "Cactus",
  description: "Un grand cactus à bras dans le désert : la fleur du sommet s'ouvre, le bras sous le pointeur se dresse.",
  category: "nature",
  tags: ["cactus", "désert", "plante grasse", "aride", "sable", "nature", "saguaro"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 34, h: 2 },
    { kind: "cyl", axis: "y", at: [0, -16, 26], radius: 3.4, h: 10, inset: 0.4, group: "left" },
    { kind: "cyl", at: [0, -16, 26], radius: 3.4, h: 16, inset: 0.4, group: "left" },
    { kind: "sphere", at: [0, -16, 42], radius: 3.4, group: "left" },
    { kind: "cyl", at: [0, 0, 0], radius: 6, h: 54, inset: 0.6, tone: "accent" },
    { kind: "sphere", at: [0, 0, 54], radius: 6, tone: "accent" },
    ...[-2, 2].map((dy) => ({ kind: "line" as const, points: [[5.6, dy, 4], [5.6, dy, 54]] as [number, number, number][] })),
    { kind: "cyl", at: [0, 0, 59], radius: 2.4, top: 4, h: 3, inset: 0.3, group: "flower" },
    { kind: "cyl", axis: "y", at: [0, 6, 18], radius: 3.4, h: 10, inset: 0.4, group: "right" },
    { kind: "cyl", at: [0, 16, 18], radius: 3.4, h: 12, inset: 0.4, group: "right" },
    { kind: "sphere", at: [0, 16, 30], radius: 3.4, group: "right" },
    { kind: "sphere", at: [20, 10, 1.5], radius: 3 },
    { kind: "sphere", at: [16, -18, 1], radius: 2 },
  ],
  groups: { flower: { move: [0, 0, 4] }, left: { move: [0, -3, 3] }, right: { move: [0, 3, 3] } },
  mark: "flower",
};

export default figure;
