import type { Figure, Part } from "../types";

// A printing calculator: keys in a grid, the display at the back and a paper tape rising from its roll.
const key = (c: number, r: number, g?: string, tall = false): Part => ({ kind: "box", at: [6 + c * 12, 30 + r * 11, 6], size: [9, tall ? 20 : 8, 2.4], r: 1.8, inset: 0.5, group: g, tone: g === "eq" ? "accent" : "base" });

const figure: Figure = {
  slug: "finance-calculator",
  title: "Calculatrice à ruban",
  description: "Une calculatrice à ruban, ses touches et son rouleau : la touche égal s'enfonce, le ruban imprimé se déroule.",
  category: "finance",
  tags: ["calculatrice", "comptabilité", "ruban", "calcul", "budget", "chiffres"],
  pro: false,
  parts: [
    { kind: "cyl", axis: "x", at: [10, -4, 12], radius: 6, h: 36, inset: 1 },
    { kind: "extrude", axis: "x", from: 14, to: 42, profile: [[-6, 18], [-4.8, 18.4], [-14, 44], [-15.2, 43.6]], r: 0.6, group: "tape" },
    ...[0, 1, 2, 3].map((k): [number, number, number][] => [[18, -6.6 - k * 2, 23 + k * 5.4], [k === 3 ? 28 : 37, -6.6 - k * 2, 23 + k * 5.4]]).map((points): Part => ({ kind: "line", points, group: "tape" })),
    { kind: "box", at: [0, 0, 0], size: [52, 86, 6], r: 5 },
    { kind: "panel", face: "z", at: 6, rect: [5, 7, 47, 22], r: 2, plate: true },
    { kind: "line", points: [[30, 12, 6.1], [42, 12, 6.1]], strong: true },
    { kind: "line", points: [[22, 17, 6.1], [42, 17, 6.1]] },
    ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => key(c, r))),
    key(3, 0),
    key(3, 1),
    key(3, 2, "eq", true),
  ],
  groups: { eq: { move: [0, 0, -1.6] }, tape: { move: [0, -3, 8] } },
  mark: "eq",
};

export default figure;
