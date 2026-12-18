import type { Figure, Part } from "../types";

// An envelope lying flat, its flap folded open behind it, a letter half out and a wax seal on the flap.
const figure: Figure = {
  slug: "communication-envelope",
  title: "Enveloppe et lettre",
  description: "Une enveloppe ouverte, son rabat déplié et son cachet : la lettre sort de l'enveloppe, le cachet se soulève.",
  category: "communication",
  tags: ["enveloppe", "lettre", "courrier", "message", "invitation", "e-mail"],
  pro: false,
  parts: [
    { kind: "slab", points: [[0, 0], [96, 0], [48, -34]], z: 0, h: 1, r: 2 },
    { kind: "cyl", at: [48, -20, 1], radius: 6, h: 1.8, inset: 1, group: "seal", tone: "accent" },
    { kind: "box", at: [8, -26, 3], size: [80, 52, 1], r: 1, inset: 0.3, group: "letter" },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "line", points: [[16, -20 + k * 6, 4.1], [k === 3 ? 50 : 80, -20 + k * 6, 4.1]], group: "letter" })),
    { kind: "box", at: [0, 0, 0], size: [96, 60, 3], r: 2 },
    { kind: "line", points: [[0, 0, 3.1], [48, 30, 3.1], [96, 0, 3.1]] },
    { kind: "line", points: [[0, 60, 3.1], [40, 34, 3.1]] },
    { kind: "line", points: [[96, 60, 3.1], [56, 34, 3.1]] },
  ],
  groups: { letter: { move: [0, -10, 14] }, seal: { move: [0, 0, 6] } },
  mark: "letter",
};

export default figure;
