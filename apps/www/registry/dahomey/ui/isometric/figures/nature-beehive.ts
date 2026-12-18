import type { Figure, Vec3 } from "../types";

// A straw skep on its stand, bees looping around the entrance, a flower nearby.
const bees: Vec3[] = [
  [20, 6, 18],
  [26, -4, 26],
  [16, 16, 30],
];

const figure: Figure = {
  slug: "nature-beehive",
  title: "Ruche",
  description: "Une ruche en paille sur son tabouret et ses abeilles : les abeilles s'envolent, le chapeau de la ruche se soulève.",
  category: "nature",
  tags: ["ruche", "abeille", "miel", "apiculture", "pollinisation", "nature", "jardin"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 34, h: 2 },
    ...[[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([x, y]) => ({ kind: "cyl" as const, at: [x, y, 0] as Vec3, radius: 1.4, h: 12, inset: 0.3 })),
    { kind: "box", at: [-13, -13, 12], size: [26, 26, 3], r: 2 },
    { kind: "cyl", at: [0, 0, 15], radius: 13, top: 11, h: 8, inset: 0.6, tone: "accent" },
    { kind: "cyl", at: [0, 0, 23], radius: 11, top: 8, h: 7, inset: 0.6, tone: "accent" },
    { kind: "panel", face: "x", at: 12.6, rect: [-3, 15, 3, 19], r: 2, plate: true },
    { kind: "cyl", at: [0, 0, 30], radius: 8, top: 1.4, h: 8, rings: [[3, 6.6]], inset: 0.5, group: "top" },
    { kind: "dots", points: bees, level: "on", size: 1.8, group: "bees" },
    { kind: "line", points: [[13, 0, 17], [20, 6, 18], [24, 2, 22], [26, -4, 26]], group: "bees" },
    { kind: "line", points: [[26, 22, 0], [26, 22, 12]], strong: true },
    { kind: "cyl", axis: "x", at: [25, 22, 14], radius: 3.4, h: 1.4, inset: 0.4, group: "flower" },
  ],
  groups: { bees: { move: [4, -4, 6] }, top: { move: [0, 0, 6] }, flower: { move: [0, 0, 3] } },
  mark: "bees",
};

export default figure;
