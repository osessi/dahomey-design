import type { Figure, Part } from "../types";

// Six equal angles, six radii: a rose diagram.
const radii = [30, 22, 34, 18, 26, 20];
const rad = (d: number) => (d * Math.PI) / 180;
const span = (i: number): [number, number] => [i * 60 - 30, i * 60 + 28];
const wedge = (i: number): [number, number][] => {
  const [a0, a1] = span(i);
  return [[0, 0], ...Array.from({ length: 8 }, (_, k): [number, number] => {
    const a = rad(a0 + ((a1 - a0) * k) / 7);
    return [radii[i] * Math.cos(a), radii[i] * Math.sin(a)];
  })];
};
const mid = (i: number) => rad(i * 60 - 1);
const order = radii.map((_, i) => i).sort((a, b) => Math.cos(mid(a)) + Math.sin(mid(a)) - (Math.cos(mid(b)) + Math.sin(mid(b))));

const figure: Figure = {
  slug: "graphiques-polar-area",
  title: "Diagramme en rose",
  description: "Un diagramme en rose, six secteurs de longueurs diverses : le secteur sous le pointeur s'écarte.",
  category: "graphiques",
  tags: ["rose", "polaire", "secteurs", "saisonnalité", "répartition", "graphique"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 38, h: 3 },
    ...[12, 24].map((r): Part => ({ kind: "cyl", at: [0, 0, 0], radius: r, h: 0.2, inset: 0.1 })),
    ...order.map((i): Part => ({ kind: "slab", points: wedge(i), z: 0, h: 6, r: 1, group: `w${i}`, tone: i === 2 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(radii.map((_, i) => [`w${i}`, { move: [7 * Math.cos(mid(i)), 7 * Math.sin(mid(i)), 2] }])),
  mark: "w2",
};

export default figure;
