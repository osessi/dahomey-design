import type { Figure, Part } from "../types";

const wheel = (x: number): Part[] => [
  { kind: "cyl", axis: "y", at: [x, 20, 7], radius: 7, h: 3, inset: 1 },
  { kind: "cyl", axis: "y", at: [x, 23, 7], radius: 2.6, h: 0.6, inset: 0.3 },
];

const figure: Figure = {
  slug: "education-school-bus",
  title: "Car scolaire",
  description: "Un car de ramassage scolaire à capot : la porte s'ouvre, le bras d'arrêt se déploie au passage du pointeur.",
  category: "education",
  tags: ["car scolaire", "bus", "ramassage", "transport", "école", "éducation", "élèves"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -8, -2], size: [112, 40, 2], r: 3 },
    { kind: "box", at: [0, 0, 5], size: [72, 22, 30], r: 3, tone: "accent" },
    ...[6, 18, 30, 42].map((x): Part => ({ kind: "panel", face: "y", at: 22, rect: [x, 20, x + 9, 30], r: 1, plate: true })),
    { kind: "line", points: [[1, 22.1, 15], [71, 22.1, 15]] },
    { kind: "box", at: [72, 1, 5], size: [16, 20, 16], r: 3 },
    { kind: "box", at: [88, 3, 7], size: [2, 16, 6], r: 1, inset: 0.3 },
    { kind: "panel", face: "x", at: 72, rect: [3, 22, 19, 32], r: 1, plate: true },
    { kind: "panel", face: "y", at: 22, rect: [57, 6, 69, 32], r: 1 },
    { kind: "panel", face: "y", at: 22.2, rect: [57, 6, 63, 32], r: 0.6, plate: true, strong: true, group: "door" },
    ...wheel(14),
    ...wheel(62),
    { kind: "box", at: [48, 22, 22], size: [1.5, 2, 4], r: 0.4, inset: 0.1 },
    { kind: "slab", points: [[49, 24], [53, 24], [55, 27], [53, 30], [49, 30], [47, 27]], z: 21, h: 6, r: 0.6, group: "stop" },
  ],
  groups: { door: { move: [-6, 0, 0] }, stop: { move: [0, 6, 0] } },
  mark: "stop",
};

export default figure;
