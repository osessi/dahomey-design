import type { Figure, Part } from "../types";

/** A woven basket with three fruits on top. */
function basket(x: number, y: number, z: number, R: number, group: string, accent = false): Part[] {
  const h = R * 0.8;
  const t = z + h;
  const f = R * 0.42;
  return [
    { kind: "cyl", at: [x, y, z], radius: R * 0.8, top: R, h, inset: 0.8, group },
    { kind: "sphere", at: [x - f * 0.7, y - f * 0.7, t + f * 0.5], radius: f, group, tone: accent ? "accent" : "base" },
    { kind: "sphere", at: [x + f * 0.9, y - f * 0.2, t + f * 0.4], radius: f, group, tone: accent ? "accent" : "base" },
    { kind: "sphere", at: [x - f * 0.1, y + f * 0.9, t + f * 0.45], radius: f, group, tone: accent ? "accent" : "base" },
  ];
}

const post = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 16], radius: 1, h: 24, inset: 0.3 });

const figure: Figure = {
  slug: "market-stall",
  title: "Étal de marché",
  description: "Un étal de marché sous sa bâche, chargé de paniers : le panier sous le pointeur se soulève.",
  category: "afrique",
  tags: ["marché", "étal", "dantokpa", "paniers", "fruits", "commerce", "vendeuse"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [68, 74, 2], r: 3 },
    post(2, 2),
    post(26, 2),
    post(2, 54),
    { kind: "box", at: [0, 0, 0], size: [28, 56, 16], r: 1.5 },
    { kind: "panel", face: "x", at: 28, rect: [4, 3, 52, 12], r: 1.5 },
    post(26, 54),
    ...basket(14, 10, 16, 7, "b0"),
    ...basket(14, 28, 16, 7, "b1", true),
    ...basket(14, 46, 16, 7, "b2"),
    { kind: "extrude", axis: "y", from: -3, to: 59, profile: [[-5, 38], [33, 38], [14, 47]], r: 1, ridges: [2], tone: "accent" },
    ...basket(46, 14, 0, 9, "g0"),
    ...basket(44, 42, 0, 8, "g1"),
  ],
  groups: {
    b0: { move: [0, 0, 6] },
    b1: { move: [0, 0, 6] },
    b2: { move: [0, 0, 6] },
    g0: { move: [0, 0, 7] },
    g1: { move: [0, 0, 7] },
  },
  mark: "b1",
};

export default figure;
