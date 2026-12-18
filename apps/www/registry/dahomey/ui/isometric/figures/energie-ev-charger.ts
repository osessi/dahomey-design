import type { Figure } from "../types";

// A charging bollard, its cable looped to the plug in the car's flank.
const figure: Figure = {
  slug: "energie-ev-charger",
  title: "Borne de recharge",
  description: "Une borne de recharge et son câble branché à une voiture électrique : la prise se décroche, l'écran de charge s'allume.",
  category: "energie",
  tags: ["borne de recharge", "voiture électrique", "recharge", "mobilité", "électricité", "énergie", "câble"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -34, -2], size: [70, 72, 2], r: 4 },
    { kind: "box", at: [-14, -28, 0], size: [10, 12, 40], r: 3 },
    { kind: "panel", face: "x", at: -4, rect: [-25, 26, -19, 34], r: 1, plate: true, group: "screen", tone: "accent" },
    { kind: "box", at: [-4, -24, 18], size: [3, 4, 6], r: 1, inset: 0.3 },
    { kind: "line", points: [[-1, -22, 18], [6, -18, 4], [10, -10, 2], [14, -4, 8]], strong: true },
    { kind: "line", points: [[14, -4, 8], [18, 0, 12]], ends: [null, "plug"] },
    { kind: "box", at: [16, -2, 10], size: [5, 4, 5], r: 1.4, group: "plug" },
    { kind: "box", at: [10, 0, 3], size: [34, 30, 13], r: 4 },
    { kind: "taper", at: [12, 2, 16], size: [26, 26, 9], top: [16, 22], r: 3 },
    { kind: "panel", face: "x", at: 44, rect: [4, 6, 26, 11], r: 1, plate: true },
    ...[[16, 30], [36, 30]].map(([x, y]) => ({ kind: "cyl" as const, axis: "y" as const, at: [x, y, 5] as [number, number, number], radius: 5, h: 2.4, inset: 0.8 })),
  ],
  groups: { plug: { move: [-4, -4, 4] }, screen: { move: [2, 0, 0] } },
  mark: "screen",
};

export default figure;
