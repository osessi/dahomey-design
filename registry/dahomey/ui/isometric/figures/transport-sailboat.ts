import type { Figure, Part } from "../types";

// A sailboat along x on calm water: a pointed hull, the mast, a mainsail and a jib.
const figure: Figure = {
  slug: "transport-sailboat",
  title: "Voilier",
  description: "Un voilier sur une eau calme, grand-voile et foc : la voile sous le pointeur se gonfle et s'écarte du mât.",
  category: "transport",
  tags: ["voilier", "voile", "mer", "navigation", "plaisance", "lagune"],
  pro: false,
  parts: [
    { kind: "cyl", at: [26, 0, -2], radius: 62, h: 2, inset: 1.5 },
    ...[[-14, 24, 10], [50, 30, 14], [10, -36, 12], [64, -20, 9]].map(([x, y, w]): Part => ({ kind: "line", points: [[x, y, 0.1], [x + w, y, 0.1]] })),
    { kind: "slab", points: [[0, -9], [44, -10], [70, 0], [44, 10], [0, 9]], z: 0, h: 9, top: 1.12, r: 3 },
    { kind: "panel", face: "z", at: 9, rect: [6, -5, 26, 5], r: 3 },
    { kind: "cyl", at: [34, 0, 9], radius: 1.4, h: 78 },
    { kind: "extrude", axis: "y", from: -0.6, to: 0.6, profile: [[31, 14], [31, 84], [-2, 14]], r: 1, group: "main", tone: "accent" },
    { kind: "line", points: [[0, 0, 14], [33, 0, 14]], strong: true, group: "main" },
    { kind: "extrude", axis: "y", from: -0.6, to: 0.6, profile: [[37, 12], [37, 76], [64, 12]], r: 1, group: "jib" },
    { kind: "line", points: [[34, 0, 87], [37, 0, 87]], strong: true },
  ],
  groups: { main: { move: [-2, 10, 0] }, jib: { move: [2, 10, 0] } },
  mark: "main",
};

export default figure;
