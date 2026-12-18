import type { Figure, Part } from "../types";

// The dial stands facing the viewer's right: u runs along y, v is the height. Bands as [start, end] angles.
const C: [number, number] = [0, 30];
const bands: [number, number][] = [
  [180, 128],
  [126, 64],
  [62, 0],
];
const rad = (d: number) => (d * Math.PI) / 180;
const wedge = ([a0, a1]: [number, number], R: number): [number, number][] => {
  const n = 6;
  return [C, ...Array.from({ length: n + 1 }, (_, k): [number, number] => {
    const a = rad(a0 + ((a1 - a0) * k) / n);
    return [C[0] - R * Math.cos(a), C[1] + R * Math.sin(a)];
  })];
};
const tipAt = (deg: number): [number, number, number] => [7, C[0] - 22 * Math.cos(rad(deg)), C[1] + 22 * Math.sin(rad(deg))];
const rest = tipAt(150);
const swung = tipAt(40);

const figure: Figure = {
  slug: "graphiques-gauge",
  title: "Jauge",
  description: "Une jauge à trois zones : l'aiguille balaie le cadran, la zone sous le pointeur avance.",
  category: "graphiques",
  tags: ["jauge", "compteur", "indicateur", "objectif", "performance", "tableau de bord"],
  pro: false,
  parts: [
    { kind: "box", at: [-2, -40, 0], size: [4, 80, 32], r: 2 },
    ...bands.map((b, i): Part => ({ kind: "extrude", axis: "x", from: 2, to: 4, profile: wedge(b, 34), r: 0.6, group: `z${i}`, tone: i === 2 ? "accent" : "base" })),
    { kind: "cyl", axis: "x", at: [4, C[0], C[1]], radius: 18, h: 1.5 },
    { kind: "box", at: [0, -42, -6], size: [12, 84, 7], r: 2 },
    { kind: "line", points: [[7, C[0], C[1]], rest], strong: true, ends: [null, "tip"] },
    { kind: "sphere", at: rest, radius: 1.8, group: "tip" },
    { kind: "cyl", axis: "x", at: [5.5, C[0], C[1]], radius: 3.5, h: 2, inset: 0.5 },
  ],
  groups: { tip: { move: [0, swung[1] - rest[1], swung[2] - rest[2]] }, z0: { move: [4, 0, 0] }, z1: { move: [4, 0, 0] }, z2: { move: [4, 0, 0] } },
  mark: "tip",
};

export default figure;
