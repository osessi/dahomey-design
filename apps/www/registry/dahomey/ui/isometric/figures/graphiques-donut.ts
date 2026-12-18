import type { Figure, Part } from "../types";

// Segments as [start, end] angles in degrees, with thin gaps between them.
const segments: [number, number][] = [
  [-20, 50],
  [52, 112],
  [114, 186],
  [188, 236],
  [238, 296],
  [298, 338],
];
const R0 = 19;
const R1 = 34;
const rad = (d: number) => (d * Math.PI) / 180;

const ring = ([a0, a1]: [number, number]): [number, number][] => {
  const n = Math.max(3, Math.round((a1 - a0) / 8));
  const outer: [number, number][] = Array.from({ length: n + 1 }, (_, k) => {
    const a = rad(a0 + ((a1 - a0) * k) / n);
    return [R1 * Math.cos(a), R1 * Math.sin(a)];
  });
  return [[R0 * Math.cos(rad(a0)), R0 * Math.sin(rad(a0))], ...outer, [R0 * Math.cos(rad(a1)), R0 * Math.sin(rad(a1))]];
};
const mid = ([a0, a1]: [number, number]) => rad((a0 + a1) / 2);
const order = segments.map((s, i) => ({ s, i })).sort((a, b) => Math.cos(mid(a.s)) + Math.sin(mid(a.s)) - (Math.cos(mid(b.s)) + Math.sin(mid(b.s))));

const figure: Figure = {
  slug: "graphiques-donut",
  title: "Graphique en anneau",
  description: "Un graphique en anneau posé sur son socle : le segment sous le pointeur s'écarte du centre.",
  category: "graphiques",
  tags: ["anneau", "donut", "répartition", "parts", "proportion", "graphique"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 40, h: 3 },
    { kind: "cyl", at: [0, 0, 0], radius: 12, h: 4, inset: 1 },
    ...order.map(({ s, i }): Part => ({ kind: "slab", points: ring(s), z: 0, h: i === 0 ? 11 : 7, r: 1, group: `s${i}`, tone: i === 0 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(segments.map((s, i) => [`s${i}`, { move: [8 * Math.cos(mid(s)), 8 * Math.sin(mid(s)), 2] }])),
  mark: "s0",
};

export default figure;
