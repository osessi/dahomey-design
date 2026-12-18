import type { Figure, Part } from "../types";

// The target stands facing the viewer's right; rings step forward as they shrink.
const rings = [26, 20, 14, 8];

const figure: Figure = {
  slug: "graphiques-target",
  title: "Cible et objectif",
  description: "Une cible dressée et sa fléchette plantée au centre : la fléchette se retire, le centre avance.",
  category: "graphiques",
  tags: ["objectif", "cible", "but", "okr", "précision", "résultat"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -4, 0], size: [6, 8, 30], r: 1.5 },
    { kind: "box", at: [-16, -20, -3], size: [24, 40, 3], r: 2 },
    ...rings.map((r, i): Part => ({ kind: "cyl", axis: "x", at: [-8 + i * 1.6, 0, 34], radius: r, h: 1.6, group: i === 3 ? "bull" : undefined, tone: i === 3 ? "accent" : "base" })),
    { kind: "cyl", axis: "x", at: [-1.6, 0, 34], radius: 0.8, h: 22, group: "dart" },
    { kind: "box", at: [16, -0.3, 30], size: [6, 0.6, 8], r: 0.3, inset: 0.1, group: "dart" },
    { kind: "box", at: [16, -4, 33.7], size: [6, 8, 0.6], r: 0.3, inset: 0.1, group: "dart" },
  ],
  groups: { dart: { move: [14, 0, 0] }, bull: { move: [4, 0, 0] } },
  mark: "dart",
};

export default figure;
