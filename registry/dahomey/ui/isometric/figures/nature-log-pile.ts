import type { Figure, Part } from "../types";

// Logs stacked in a pyramid (rows of 4, 3, 2, 1), end grain toward the viewer; an axe in the chopping block.
const logs: Part[] = [];
let n = 0;
for (let row = 0; row < 4; row++)
  for (let i = 0; i < 4 - row; i++) {
    const y = -20 + row * 5 + i * 10;
    const z = 5 + row * 8.6;
    const g = row === 3 ? "top" : undefined;
    logs.push({ kind: "cyl", axis: "x", at: [-20, y, z], radius: 5, h: 34, inset: 1.2, group: g, tone: row === 3 ? "accent" : "base" });
    n++;
  }

const figure: Figure = {
  slug: "nature-log-pile",
  title: "Tas de bûches",
  description: "Un tas de bûches empilées et un billot où la hache est plantée : la bûche du haut roule, la hache se lève.",
  category: "nature",
  tags: ["bûche", "bois", "chauffage", "forêt", "hache", "nature", "hiver"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -28, -2], size: [62, 66, 2], r: 4 },
    ...logs,
    { kind: "cyl", at: [24, 26, 0], radius: 7, h: 10, inset: 1 },
    { kind: "line", points: [[24, 26, 10], [24, 30, 30]], strong: true, group: "axe" },
    { kind: "slab", points: [[21, 23], [27, 23], [28, 27], [20, 27]], z: 8, h: 4, r: 0.6, group: "axe" },
  ],
  groups: { top: { move: [0, 8, -2] }, axe: { move: [0, 0, 8] } },
  mark: "top",
};

export default figure;
