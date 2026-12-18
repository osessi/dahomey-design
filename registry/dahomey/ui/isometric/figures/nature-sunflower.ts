import type { Figure, Part, Vec3 } from "../types";

// Sunflowers: a stalk, two leaves, and a head turned to the viewer (a disc of seeds ringed with petals).
function flower(x: number, y: number, h: number, R: number, g: string, accent: boolean): Part[] {
  const petals: Vec3[] = Array.from({ length: 14 }, (_, k): Vec3 => {
    const a = (k / 14) * Math.PI * 2;
    return [x + 1.2, y + (R + 2.6) * Math.cos(a), h + (R + 2.6) * Math.sin(a)];
  });
  return [
    { kind: "line", points: [[x, y, 0], [x, y, h - R]], strong: true },
    { kind: "slab", points: [[x, y], [x + 4, y + 6], [x + 1, y + 12], [x - 2, y + 5]], z: h * 0.35, h: 0.6, r: 1.5 },
    { kind: "slab", points: [[x, y], [x + 3, y - 6], [x, y - 11], [x - 3, y - 5]], z: h * 0.55, h: 0.6, r: 1.5 },
    { kind: "dots", points: petals, size: 2.6, level: "m", group: g },
    { kind: "cyl", axis: "x", at: [x - 1, y, h], radius: R, h: 2.4, inset: 0.8, group: g, tone: accent ? "accent" : "base" },
  ];
}

const figure: Figure = {
  slug: "nature-sunflower",
  title: "Tournesols",
  description: "Trois tournesols de hauteurs différentes, têtes tournées vers le soleil : la fleur sous le pointeur se lève.",
  category: "nature",
  tags: ["tournesol", "fleur", "été", "jardin", "champ", "nature", "soleil"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -36, -2], size: [34, 74, 2], r: 3 },
    ...flower(-4, -20, 46, 7, "f0", false),
    ...flower(0, 2, 58, 8, "f1", true),
    ...flower(4, 22, 40, 6, "f2", false),
  ],
  groups: { f1: { move: [0, 0, 5] }, f0: { move: [0, 0, 5] }, f2: { move: [0, 0, 5] } },
  mark: "f1",
};

export default figure;
