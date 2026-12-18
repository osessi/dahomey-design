import type { Figure, Part } from "../types";

// A traffic light on its pole at a crossing, lamps on its +x face, a push button lower down.
const lamp = (z: number, g: string, accent = false): Part[] => [
  { kind: "cyl", axis: "x", at: [12, 6, z], radius: 4.6, h: 1.2, inset: 0.6, group: g, tone: accent ? "accent" : "base" },
  { kind: "extrude", axis: "y", from: 1, to: 11, profile: [[13, z + 5], [19, z + 5], [13, z + 7]], r: 0.6, group: g },
];

const figure: Figure = {
  slug: "transport-traffic-light",
  title: "Feu tricolore",
  description: "Un feu tricolore au bord d'un passage piéton : le feu sous le pointeur s'avance, le bouton d'appel s'enfonce.",
  category: "transport",
  tags: ["feu", "signalisation", "carrefour", "circulation", "piéton", "route"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -16, -2], size: [70, 46, 2], r: 3 },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "box", at: [22 + k * 6, -10, 0], size: [3.4, 34, 0.4], r: 0.5, inset: 0.2 })),
    { kind: "cyl", at: [4, 6, 0], radius: 5, h: 2 },
    { kind: "cyl", at: [4, 6, 2], radius: 1.8, h: 46 },
    { kind: "box", at: [5.8, 3, 16], size: [4, 6, 8], r: 1.2, group: "button" },
    { kind: "cyl", axis: "x", at: [9.8, 6, 21], radius: 1.4, h: 0.8, inset: 0.3, group: "button" },
    { kind: "box", at: [-2, 0, 46], size: [14, 12, 40], r: 3 },
    ...lamp(78, "top"),
    ...lamp(66, "mid"),
    ...lamp(54, "low", true),
  ],
  groups: { low: { move: [4, 0, 0] }, mid: { move: [4, 0, 0] }, top: { move: [4, 0, 0] }, button: { move: [-1.4, 0, 0] } },
  mark: "low",
};

export default figure;
