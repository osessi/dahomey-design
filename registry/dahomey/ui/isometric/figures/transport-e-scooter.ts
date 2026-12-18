import type { Figure } from "../types";

// An electric kick scooter along x: the deck, two small wheels, the stem and its handlebar.
const figure: Figure = {
  slug: "transport-e-scooter",
  title: "Trottinette électrique",
  description: "Une trottinette électrique sur sa béquille : la potence se plie vers le plateau, le phare avant s'allume.",
  category: "transport",
  tags: ["trottinette", "électrique", "micromobilité", "ville", "trajet", "recharge"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -16, -2], size: [96, 32, 2], r: 3 },
    { kind: "cyl", axis: "y", at: [0, -2.5, 5], radius: 5, h: 5, inset: 1 },
    { kind: "line", points: [[10, 4, 5], [6, 10, 0]], strong: true },
    { kind: "box", at: [2, -5, 5], size: [52, 10, 3], r: 2.5, tone: "accent" },
    { kind: "panel", face: "z", at: 8, rect: [8, -3, 46, 3], r: 1.5 },
    { kind: "box", at: [52, -3.5, 4], size: [8, 7, 6], r: 2 },
    { kind: "cyl", axis: "y", at: [62, -2.5, 5], radius: 5, h: 5, inset: 1 },
    { kind: "cyl", at: [58, 0, 10], radius: 1.8, h: 48, group: "stem" },
    { kind: "cyl", axis: "y", at: [58, -14, 58], radius: 1.4, h: 28, group: "stem" },
    { kind: "box", at: [56, -3, 52], size: [6, 6, 4], r: 1.5, group: "stem" },
    { kind: "cyl", axis: "x", at: [60, 0, 48], radius: 2, h: 2, inset: 0.4, group: "light" },
    { kind: "dots", points: [[62, 0, 48]], level: "on", size: 1.4, group: "light" },
  ],
  groups: { stem: { move: [0, 0, -12] }, light: { move: [4, 0, 0] } },
  mark: "stem",
};

export default figure;
