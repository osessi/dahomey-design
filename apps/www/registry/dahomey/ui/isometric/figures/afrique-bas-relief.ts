import type { Figure, Part } from "../types";

// Three rows of square niches; each holds an abstract relief built of simple shapes.
const cells: [number, number][] = [];
for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) cells.push([6 + col * 24, 8 + row * 24]);

function relief(i: number, y: number, z: number): Part[] {
  const g = `r${i}`;
  const tone = i === 4 ? "accent" : "base";
  const plaque: Part = { kind: "box", at: [10, y + 2, z + 2], size: [2.5, 16, 16], r: 1.5, inset: 0.6, group: g, tone };
  const motif: Part[][] = [
    [{ kind: "cyl", axis: "x", at: [12.5, y + 10, z + 10], radius: 5, h: 1.6, inset: 0.5, group: g }],
    [{ kind: "extrude", axis: "x", from: 12.5, to: 14, profile: [[y + 4, z + 4], [y + 16, z + 4], [y + 10, z + 15]], r: 0.6, group: g }],
    [
      { kind: "box", at: [12.5, y + 4, z + 4], size: [1.6, 12, 4], r: 0.6, inset: 0.3, group: g },
      { kind: "box", at: [12.5, y + 6.5, z + 8], size: [1.6, 7, 4], r: 0.6, inset: 0.3, group: g },
      { kind: "box", at: [12.5, y + 8.5, z + 12], size: [1.6, 3, 3.5], r: 0.6, inset: 0.3, group: g },
    ],
    [{ kind: "extrude", axis: "x", from: 12.5, to: 14, profile: [[y + 10, z + 3.5], [y + 16.5, z + 10], [y + 10, z + 16.5], [y + 3.5, z + 10]], r: 0.6, group: g }],
    [{ kind: "cyl", axis: "x", at: [12.5, y + 10, z + 10], radius: 5.5, h: 1.2, inset: 0.4, group: g }, { kind: "cyl", axis: "x", at: [13.7, y + 10, z + 10], radius: 2.6, h: 1.2, inset: 0.3, group: g }],
    [{ kind: "box", at: [12.5, y + 5, z + 5], size: [1.6, 10, 10], r: 0.6, inset: 0.3, group: g }, { kind: "box", at: [14.1, y + 7.5, z + 7.5], size: [1.2, 5, 5], r: 0.5, inset: 0.2, group: g }],
  ];
  return [plaque, ...motif[i]];
}

const figure: Figure = {
  slug: "afrique-bas-relief",
  title: "Mur de bas-reliefs",
  description: "Un mur de terre à niches, à la manière des bas-reliefs d'Abomey, en motifs abstraits : la plaque sous le pointeur avance.",
  category: "afrique",
  tags: ["bas-relief", "abomey", "dahomey", "mur", "terre", "patrimoine", "bénin"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -4, -2], size: [26, 86, 2], r: 2 },
    { kind: "box", at: [0, 0, 0], size: [10, 78, 56], r: 1 },
    { kind: "box", at: [-1, -1, 56], size: [12, 80, 3], r: 1 },
    ...cells.map(([y, z]): Part => ({ kind: "panel", face: "x", at: 10, rect: [y, z, y + 20, z + 20], r: 1, plate: true })),
    ...cells.flatMap(([y, z], i) => relief(i, y, z)),
  ],
  groups: Object.fromEntries(cells.map((_, i) => [`r${i}`, { move: [6, 0, 0] }])),
  mark: "r4",
};

export default figure;
