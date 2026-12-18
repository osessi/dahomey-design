import type { Figure, Part } from "../types";

// A fan of colour chips standing in a row on a stand, each with a swatch band and a name line.
const N = 6;
const chip = (k: number): Part[] => {
  const y = k * 9;
  const g = `c${k}`;
  const h = 52 - k * 3;
  return [
    { kind: "box", at: [0, y, 4], size: [30, 2, h], r: 2, inset: 0.4, group: g, tone: k === 2 ? "accent" : "base" },
    { kind: "panel", face: "y", at: y + 2, rect: [3, 4 + h - 22, 27, 4 + h - 4], r: 1.5, plate: true, group: g, tone: k === 2 ? "accent" : "base" },
    { kind: "line", points: [[4, y + 2.1, 10], [18, y + 2.1, 10]], group: g },
  ];
};

const figure: Figure = {
  slug: "interface-color-palette",
  title: "Nuancier",
  description: "Un nuancier de six couleurs dressé sur son socle : la nuance sous le pointeur se lève au-dessus des autres.",
  category: "interface",
  tags: ["couleurs", "nuancier", "palette", "thème", "design", "charte"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, 0], size: [42, N * 9 + 8, 4], r: 3 },
    ...Array.from({ length: N }, (_, k) => chip(k)).flat(),
  ],
  groups: Object.fromEntries(Array.from({ length: N }, (_, k) => [`c${k}`, { move: [0, 0, 14] }])),
  mark: "c2",
  spread: 0.15,
};

export default figure;
