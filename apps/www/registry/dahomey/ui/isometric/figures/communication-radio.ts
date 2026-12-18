import type { Figure, Part } from "../types";

// A transistor radio facing +y: a speaker grille, a tuning dial, two knobs, a carry handle and an aerial.
const figure: Figure = {
  slug: "communication-radio",
  title: "Poste de radio",
  description: "Un poste de radio à transistors : l'antenne se déploie, le bouton de réglage sort sous le pointeur.",
  category: "communication",
  tags: ["radio", "transistor", "ondes", "émission", "antenne", "écoute"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -6, -3], size: [96, 46, 3], r: 4 },
    { kind: "line", points: [[60, 4, 40], [86, -8, 86]], strong: true, group: "aerial" },
    { kind: "dots", points: [[86, -8, 86]], size: 1.8, group: "aerial" },
    { kind: "box", at: [0, 0, 0], size: [76, 26, 40], r: 5 },
    { kind: "extrude", axis: "x", from: 20, to: 56, profile: [[10, 40], [16, 40], [16, 47], [10, 47]], r: 2 },
    { kind: "panel", face: "y", at: 26, rect: [6, 6, 36, 34], r: 3, plate: true },
    { kind: "dots", points: Array.from({ length: 36 }, (_, i): [number, number, number] => [10 + (i % 6) * 4.4, 26, 10 + Math.floor(i / 6) * 4.4]), size: 1 },
    { kind: "panel", face: "y", at: 26, rect: [42, 24, 70, 34], r: 2, plate: true },
    ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ kind: "line", points: [[45 + k * 4.4, 26.1, 26], [45 + k * 4.4, 26.1, k % 2 ? 28 : 30]] })),
    { kind: "line", points: [[55, 26.1, 25], [55, 26.1, 33]], strong: true },
    { kind: "cyl", axis: "y", at: [48, 26, 13], radius: 5, h: 2.4, inset: 0.8 },
    { kind: "cyl", axis: "y", at: [64, 26, 13], radius: 5, h: 2.4, inset: 0.8, group: "knob", tone: "accent" },
  ],
  groups: { aerial: { move: [6, -3, 10] }, knob: { move: [0, 4, 0] } },
  mark: "knob",
};

export default figure;
