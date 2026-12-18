import type { Figure, Part } from "../types";

const levels = [0, 1, 2];

const figure: Figure = {
  slug: "fichiers-letter-trays",
  title: "Corbeilles à courrier",
  description: "Trois corbeilles à courrier superposées : la feuille de l'étage sous le pointeur glisse vers l'avant.",
  category: "fichiers",
  tags: ["corbeille", "courrier", "bannette", "classement", "papier", "bureau"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [3, 44, 48], r: 1.2 },
    ...levels.flatMap((k): Part[] => {
      const z = k * 16;
      const g = `s${k}`;
      return [
        { kind: "box", at: [0, 0, z], size: [44, 44, 2], r: 1.5 },
        { kind: "box", at: [6, 4, z + 2], size: [34, 36, 0.8], r: 0.6, inset: 0.3, group: g, tone: k === 1 ? "accent" : "base" },
        ...[12, 18, 24].map((y, j): Part => ({ kind: "line", points: [[12, y, z + 2.8], [j === 0 ? 24 : 32, y, z + 2.8]], group: g })),
        { kind: "box", at: [0, 0, z + 2], size: [44, 2, 5], r: 0.8 },
        { kind: "box", at: [0, 42, z + 2], size: [44, 2, 5], r: 0.8 },
        { kind: "box", at: [42, 2, z + 2], size: [2, 40, 3], r: 0.8 },
      ];
    }),
  ],
  groups: { s0: { move: [16, 0, 0] }, s1: { move: [16, 0, 0] }, s2: { move: [16, 0, 0] } },
  mark: "s1",
};

export default figure;
