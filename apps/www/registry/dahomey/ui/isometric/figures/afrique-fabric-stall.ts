import type { Figure, Part } from "../types";

/** A pile of folded pagnes: stacked flat bolts, each a little offset. */
function pile(x: number, y: number, n: number, g: string, accent: boolean): Part[] {
  return Array.from({ length: n }, (_, k): Part => ({
    kind: "box",
    at: [x + (k % 2) * 0.8, y - (k % 2) * 0.6, 22 + k * 3],
    size: [16, 14, 3],
    r: 1.2,
    inset: 0.5,
    group: g,
    tone: accent && k === n - 1 ? "accent" : "base",
  }));
}

const leg = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.2, h: 20, inset: 0.3 });

const figure: Figure = {
  slug: "afrique-fabric-stall",
  title: "Étal de pagnes",
  description: "Un étal de pagnes pliés sous un parasol, comme au marché Dantokpa : la pile sous le pointeur se soulève.",
  category: "afrique",
  tags: ["pagne", "wax", "tissu", "dantokpa", "marché", "étal", "cotonou"],
  pro: false,
  parts: [
    { kind: "cyl", at: [-4, 32, 0], radius: 1, h: 52, inset: 0.2 },
    leg(2, 2),
    leg(36, 2),
    leg(2, 62),
    { kind: "box", at: [0, 0, 20], size: [38, 64, 2], r: 1 },
    ...pile(3, 4, 4, "p0", false),
    ...pile(3, 24, 5, "p1", false),
    ...pile(3, 44, 3, "p2", false),
    ...pile(20, 6, 3, "p3", false),
    ...pile(20, 26, 4, "p4", true),
    ...pile(20, 46, 2, "p3", false),
    leg(36, 62),
    { kind: "cyl", at: [-4, 32, 48], radius: 26, top: 1.2, h: 15, rings: [[3, 23]], inset: 0.6, group: "parasol" },
  ],
  groups: {
    p0: { move: [0, 0, 6] },
    p1: { move: [0, 0, 6] },
    p2: { move: [0, 0, 6] },
    p3: { move: [0, 0, 6] },
    p4: { move: [0, 0, 6] },
    parasol: { move: [0, 0, 7] },
  },
  mark: "p4",
};

export default figure;
