import type { Figure, Part } from "../types";

// Steps as [base, height]: the start, three changes, the total.
const steps: [number, number][] = [
  [0, 16],
  [16, 10],
  [20, 6],
  [20, 12],
  [0, 32],
];

const figure: Figure = {
  slug: "graphiques-waterfall",
  title: "Graphique en cascade",
  description: "Un graphique en cascade, du départ au total : la marche sous le pointeur monte, ses liaisons suivent.",
  category: "graphiques",
  tags: ["cascade", "waterfall", "écart", "variation", "budget", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, 0, -3], size: [70, 24, 3], r: 3 },
    ...steps.slice(0, -1).map(([b, h], k): Part => {
      const top = k === 2 ? b : b + h;
      return { kind: "line", points: [[4 + k * 13 + 8, 12, top], [4 + (k + 1) * 13, 12, top]], ends: [`s${k}`, `s${k + 1}`] };
    }),
    ...steps.map(([b, h], k): Part => ({ kind: "box", at: [4 + k * 13, 8, b], size: [8, 8, h], r: 1.2, group: `s${k}`, tone: k === 4 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(steps.map((_, k) => [`s${k}`, { move: [0, 0, 6] }])),
  mark: "s4",
};

export default figure;
