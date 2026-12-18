import type { Figure, Part } from "../types";

/** A pine: a trunk and three stacked cones, each narrower and higher. */
function pine(x: number, y: number, s: number, g: string, accent: boolean): Part[] {
  const tone = accent ? "accent" : "base";
  return [
    { kind: "cyl", at: [x, y, 0], radius: 1.8 * s, h: 8 * s, inset: 0.3 },
    { kind: "cyl", at: [x, y, 6 * s], radius: 11 * s, top: 3 * s, h: 14 * s, inset: 0.6, group: g, tone },
    { kind: "cyl", at: [x, y, 15 * s], radius: 8.5 * s, top: 2 * s, h: 13 * s, inset: 0.5, group: g, tone },
    { kind: "cyl", at: [x, y, 24 * s], radius: 6 * s, top: 0.3, h: 13 * s, inset: 0.4, group: g, tone },
  ];
}

const figure: Figure = {
  slug: "nature-pine-forest",
  title: "Forêt de pins",
  description: "Un bosquet de pins de tailles différentes sur un tertre : le pin sous le pointeur se dresse.",
  category: "nature",
  tags: ["forêt", "pin", "conifère", "arbre", "montagne", "nature", "bois"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 40, h: 2 },
    ...pine(-14, -14, 1.3, "t0", false),
    ...pine(16, -10, 1, "t1", false),
    ...pine(-12, 14, 0.9, "t2", false),
    ...pine(10, 14, 1.15, "t3", true),
    { kind: "sphere", at: [26, 8, 3], radius: 3 },
  ],
  groups: { t3: { move: [0, 0, 6] }, t0: { move: [0, 0, 6] }, t1: { move: [0, 0, 6] }, t2: { move: [0, 0, 6] } },
  mark: "t3",
};

export default figure;
