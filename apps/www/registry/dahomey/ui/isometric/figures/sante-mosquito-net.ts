import type { Figure, Part } from "../types";

// A bed under a treated mosquito net hung from a ring: the net falls in a cone around the bed.
const ring = { x: 22, y: 14, z: 62 };
const corners: [number, number][] = [
  [-2, -4],
  [46, -4],
  [-2, 32],
  [46, 32],
];

const figure: Figure = {
  slug: "sante-mosquito-net",
  title: "Moustiquaire",
  description: "Un lit sous sa moustiquaire imprégnée, contre le paludisme : la moustiquaire se relève, l'oreiller se gonfle.",
  category: "sante",
  tags: ["moustiquaire", "paludisme", "prévention", "lit", "santé", "moustique", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -14, -2], size: [72, 58, 2], r: 3 },
    ...corners.slice(0, 3).map(([x, y]): Part => ({ kind: "cyl", at: [x + 3, y + 3, 0], radius: 1.2, h: 8, inset: 0.2 })),
    { kind: "box", at: [0, 0, 8], size: [44, 28, 4], r: 1.5 },
    { kind: "box", at: [1, 1, 12], size: [42, 26, 5], r: 2.5 },
    { kind: "box", at: [3, 4, 17], size: [10, 20, 4], r: 2, group: "pillow" },
    { kind: "box", at: [16, 1, 17], size: [27, 26, 1.6], r: 1.4, inset: 0.4 },
    { kind: "cyl", at: [corners[3][0] - 3, corners[3][1] - 3, 0], radius: 1.2, h: 8, inset: 0.2 },
    { kind: "line", points: [[ring.x, ring.y, 76], [ring.x, ring.y, ring.z + 2]], strong: true },
    { kind: "cyl", at: [ring.x, ring.y, ring.z], radius: 5, h: 2, inset: 0.4, group: "net" },
    ...corners.map(([x, y]): Part => ({ kind: "line", points: [[ring.x + (x - ring.x) * 0.12, ring.y + (y - ring.y) * 0.12, ring.z], [x, y, 20], [x, y, 6]], group: "net", tone: "accent" })),
    { kind: "line", points: [[-2, -4, 6], [46, -4, 6], [46, 32, 6], [-2, 32, 6]], closed: true, group: "net", tone: "accent" },
    { kind: "line", points: [[-2, -4, 20], [46, -4, 20], [46, 32, 20], [-2, 32, 20]], closed: true, group: "net", tone: "accent" },
  ],
  groups: { net: { move: [0, 0, 10] }, pillow: { move: [0, 0, 4] } },
  mark: "net",
};

export default figure;
