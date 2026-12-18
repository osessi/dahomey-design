import type { Figure, Part } from "../types";

// Slices as [start, end] angles in degrees.
const slices: [number, number][] = [
  [-20, 110],
  [110, 200],
  [200, 270],
  [270, 340],
];
const R = 30;

const wedge = ([a0, a1]: [number, number]): [number, number][] => {
  const pts: [number, number][] = [[0, 0]];
  const n = Math.max(3, Math.round((a1 - a0) / 10));
  for (let k = 0; k <= n; k++) {
    const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
    pts.push([R * Math.cos(a), R * Math.sin(a)]);
  }
  return pts;
};
const mid = ([a0, a1]: [number, number]) => (((a0 + a1) / 2) * Math.PI) / 180;

const order = slices.map((s, i) => ({ s, i })).sort((a, b) => Math.cos(mid(a.s)) + Math.sin(mid(a.s)) - (Math.cos(mid(b.s)) + Math.sin(mid(b.s))));

const figure: Figure = {
  slug: "pie-chart",
  title: "Diagramme circulaire",
  description: "Un camembert en volume : la part sous le pointeur se détache du disque.",
  category: "graphiques",
  tags: ["camembert", "diagramme", "répartition", "parts", "pourcentage", "statistiques", "graphique"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 40, h: 3 },
    ...order.map(({ s, i }): Part => ({ kind: "slab", points: wedge(s), z: 0, h: i === 0 ? 12 : 8, r: 1.2, group: `p${i}`, tone: i === 0 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(slices.map((s, i) => [`p${i}`, { move: [9 * Math.cos(mid(s)), 9 * Math.sin(mid(s)), 0] }])),
  mark: "p0",
};

export default figure;
