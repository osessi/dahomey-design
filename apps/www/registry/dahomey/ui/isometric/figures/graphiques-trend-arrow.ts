import type { Figure, Part } from "../types";

// The zigzag, in the x–z plane: [x, z].
const path: [number, number][] = [
  [0, 10],
  [16, 22],
  [28, 16],
  [46, 34],
  [56, 40],
];
const T = 2.4;
const bars: [number, number][] = [
  [4, 8],
  [20, 14],
  [36, 18],
  [52, 26],
];

const figure: Figure = {
  slug: "graphiques-trend-arrow",
  title: "Flèche de tendance",
  description: "Une flèche en zigzag qui monte au-dessus des barres : la flèche s'élève, la barre sous le pointeur aussi.",
  category: "graphiques",
  tags: ["tendance", "croissance", "hausse", "progression", "résultats", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -4, -3], size: [68, 30, 3], r: 3 },
    ...bars.map(([x, h], i): Part => ({ kind: "box", at: [x, 12, 0], size: [7, 10, h], r: 1, group: `b${i}` })),
    ...path.slice(1).map(([x1, z1], k): Part => {
      const [x0, z0] = path[k];
      return { kind: "extrude", axis: "y", from: 4, to: 7, profile: [[x0, z0 - T], [x1, z1 - T], [x1, z1 + T], [x0, z0 + T]], r: 0.6, group: "arrow", tone: "accent" };
    }),
    { kind: "extrude", axis: "y", from: 4, to: 7, profile: [[52, 31], [66, 46], [48, 47]], r: 1, group: "arrow", tone: "accent" },
  ],
  groups: { arrow: { move: [0, 0, 8] }, b0: { move: [0, 0, 6] }, b1: { move: [0, 0, 6] }, b2: { move: [0, 0, 6] }, b3: { move: [0, 0, 6] } },
  mark: "arrow",
};

export default figure;
