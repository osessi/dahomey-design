import type { Figure, Part } from "../types";

// The syringe lies along -y, needle up and to the right; a vial stands beside it.
const figure: Figure = {
  slug: "sante-syringe",
  title: "Seringue et flacon",
  description: "Une seringue graduée et un flacon de vaccin : le piston s'enfonce, le flacon se soulève.",
  category: "sante",
  tags: ["seringue", "vaccin", "injection", "flacon", "vaccination", "santé", "piqûre"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -40, -2], size: [44, 80, 2], r: 4 },
    { kind: "cyl", at: [20, -28, 0], radius: 6, h: 14, inset: 0.8, group: "vial" },
    { kind: "cyl", at: [20, -28, 14], radius: 3.6, h: 2, inset: 0.4, group: "vial" },
    { kind: "cyl", at: [20, -28, 16], radius: 4.6, h: 3.5, inset: 0.5, group: "vial" },
    { kind: "line", points: [[3, -36, 8], [3, -21, 8]], strong: true },
    { kind: "cyl", axis: "y", at: [3, -21, 8], radius: 1.4, top: 2.4, h: 5, inset: 0.3 },
    { kind: "cyl", axis: "y", at: [3, -16, 8], radius: 5, h: 32, inset: 0.8 },
    { kind: "cyl", axis: "y", at: [3, -16, 8], radius: 4.2, h: 14, inset: 0.6, tone: "accent" },
    ...[-12, -6, 0, 6, 12].map((y): Part => ({ kind: "line", points: [[7.8, y, 9], [7.8, y, 12.5]] })),
    { kind: "box", at: [-5, 16, 2], size: [16, 2, 12], r: 1 },
    { kind: "cyl", axis: "y", at: [3, 18, 8], radius: 1.4, h: 12, inset: 0.2, group: "plunger" },
    { kind: "box", at: [-3, 30, 2], size: [12, 2, 12], r: 1, group: "plunger" },
  ],
  groups: { plunger: { move: [0, -9, 0] }, vial: { move: [0, 0, 8] } },
  mark: "plunger",
};

export default figure;
