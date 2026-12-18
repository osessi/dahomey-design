import type { Figure, Part } from "../types";

// Tiers from the narrow bottom up: [bottom radius, top radius].
const tiers: [number, number][] = [
  [6, 11],
  [12, 18],
  [19, 25],
  [26, 32],
];

const figure: Figure = {
  slug: "graphiques-funnel",
  title: "Entonnoir de conversion",
  description: "Un entonnoir en quatre étages : l'étage sous le pointeur glisse hors de la pile.",
  category: "graphiques",
  tags: ["entonnoir", "conversion", "funnel", "prospects", "ventes", "marketing"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 14, h: 3 },
    ...tiers.flatMap(([r0, r1], i): Part[] => [
      { kind: "cyl", at: [0, 0, i * 12], radius: r0, top: r1, h: 10, group: `t${i}`, tone: i === 0 ? "accent" : "base" },
    ]),
  ],
  groups: Object.fromEntries(tiers.map((_, i) => [`t${i}`, { move: [7, 7, 0] }])),
  mark: "t0",
};

export default figure;
