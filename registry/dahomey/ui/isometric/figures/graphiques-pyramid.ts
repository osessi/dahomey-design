import type { Figure, Part } from "../types";

// Levels from the base up: [half width at the foot, half width at the top].
const levels: [number, number][] = [
  [32, 26],
  [24, 18],
  [16, 10],
  [8, 2],
];

const figure: Figure = {
  slug: "graphiques-pyramid",
  title: "Pyramide à étages",
  description: "Une pyramide en quatre étages : l'étage sous le pointeur glisse vers l'avant.",
  category: "graphiques",
  tags: ["pyramide", "hiérarchie", "niveaux", "segmentation", "priorités", "graphique"],
  pro: false,
  parts: levels.map(([a, b], i): Part => ({ kind: "taper", at: [-a, -a, i * 12], size: [2 * a, 2 * a, 10], top: [2 * b, 2 * b], r: 1.5, group: `l${i}`, tone: i === 3 ? "accent" : "base" })),
  groups: { l0: { move: [6, 6, 0] }, l1: { move: [6, 6, 0] }, l2: { move: [6, 6, 0] }, l3: { move: [0, 0, 10] } },
  mark: "l3",
};

export default figure;
