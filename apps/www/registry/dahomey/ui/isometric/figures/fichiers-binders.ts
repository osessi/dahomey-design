import type { Figure, Part } from "../types";

// Ring binders standing in a row on a shelf, spines facing the viewer: [y, width, height].
const binders: [number, number, number][] = [
  [0, 8, 40],
  [9, 10, 44],
  [20, 8, 38],
  [29, 10, 44],
];

const figure: Figure = {
  slug: "fichiers-binders",
  title: "Classeurs à anneaux",
  description: "Des classeurs alignés sur une étagère : celui sous le pointeur sort du rang.",
  category: "fichiers",
  tags: ["classeur", "anneaux", "étagère", "rangement", "dossiers", "bureau"],
  pro: false,
  parts: [
    { kind: "box", at: [-2, -4, -3], size: [36, 54, 3], r: 1.5 },
    { kind: "box", at: [-2, -4, 0], size: [32, 3, 30], r: 1 },
    ...binders.flatMap(([y, w, h], i): Part[] => {
      const g = `b${i}`;
      const tone = i === 1 ? "accent" : "base";
      return [
        { kind: "box", at: [0, y, 0], size: [28, w, h], r: 1.5, group: g, tone },
        { kind: "panel", face: "x", at: 28, rect: [y + 1.6, h - 14, y + w - 1.6, h - 5], r: 1, plate: true, group: g },
        { kind: "panel", face: "x", at: 28, rect: [y + w / 2 - 1.6, 6, y + w / 2 + 1.6, 12], r: 1.6, group: g, strong: true },
      ];
    }),
    { kind: "box", at: [4, 42, 0], size: [20, 2.5, 22], r: 1 },
  ],
  groups: Object.fromEntries(binders.map((_, i) => [`b${i}`, { move: [12, 0, 0] }])),
  mark: "b1",
};

export default figure;
