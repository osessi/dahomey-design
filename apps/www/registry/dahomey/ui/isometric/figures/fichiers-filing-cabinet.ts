import type { Figure, Part } from "../types";

const levels = [0, 1, 2];

const figure: Figure = {
  slug: "fichiers-filing-cabinet",
  title: "Classeur à tiroirs",
  description: "Un meuble classeur à trois tiroirs : le tiroir sous le pointeur s'ouvre et montre ses dossiers.",
  category: "fichiers",
  tags: ["classeur", "tiroir", "meuble", "archives", "dossiers suspendus", "bureau"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [22, 36, 62], r: 1.5 },
    ...levels.flatMap((k): Part[] => {
      const z = 2 + k * 20;
      const g = `d${k}`;
      return [
        { kind: "box", at: [16, 2, z], size: [14, 32, 18], r: 1, group: g },
        ...[0, 1, 2, 3].map((j): Part => ({ kind: "box", at: [18 + j * 2.6, 5, z + 18], size: [1, 26, 4 + (j % 2) * 2], r: 0.4, inset: 0.3, group: g, tone: k === 1 && j === 2 ? "accent" : "base" })),
        { kind: "box", at: [30, 1.5, z - 0.5], size: [2.5, 33, 19], r: 1.2, group: g, tone: k === 1 ? "accent" : "base" },
        { kind: "panel", face: "x", at: 32.5, rect: [12, z + 12, 24, z + 15], r: 1.5, group: g, strong: true },
        { kind: "panel", face: "x", at: 32.5, rect: [14, z + 5, 22, z + 9], r: 0.8, group: g },
      ];
    }),
    { kind: "box", at: [0, 34, 0], size: [30, 2.5, 62], r: 1 },
    { kind: "box", at: [0, 0, 62], size: [30, 36.5, 2.5], r: 1.2 },
  ],
  groups: { d0: { move: [12, 0, 0] }, d1: { move: [14, 0, 0] }, d2: { move: [12, 0, 0] } },
  mark: "d1",
};

export default figure;
