import type { Figure, Part } from "../types";

// Three pots in a row along -y show a plant growing: a seed, a sprout, a young plant.
const pot = (y: number): Part[] => [
  { kind: "cyl", at: [0, y, 0], radius: 7, top: 9, h: 12, rings: [[10, 9.2]], inset: 0.8 },
  { kind: "panel", face: "z", at: 12, rect: [-8, y - 8, 8, y + 8], r: 8, plate: true },
];

const figure: Figure = {
  slug: "nature-seedlings",
  title: "Semis qui pousse",
  description: "Trois pots en rang, de la graine à la jeune plante : la pousse sous le pointeur grandit.",
  category: "nature",
  tags: ["semis", "pousse", "croissance", "plante", "jardinage", "nature", "germination"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -44, -2], size: [28, 88, 2], r: 3 },
    ...pot(-28),
    { kind: "line", points: [[0, -28, 12], [0, -28, 34]], strong: true, group: "g2" },
    { kind: "slab", points: [[0, -28], [5, -24], [10, -24], [6, -29]], z: 22, h: 0.5, r: 1.5, group: "g2" },
    { kind: "slab", points: [[0, -28], [-5, -32], [-10, -32], [-6, -27]], z: 28, h: 0.5, r: 1.5, group: "g2" },
    { kind: "slab", points: [[0, -28], [4, -34], [3, -40], [-1, -34]], z: 34, h: 0.5, r: 1.5, group: "g2", tone: "accent" },
    ...pot(0),
    { kind: "line", points: [[0, 0, 12], [0, 0, 22]], strong: true, group: "g1" },
    { kind: "slab", points: [[0, 0], [4, 3], [7, 2], [4, -1]], z: 22, h: 0.4, r: 1, group: "g1" },
    { kind: "slab", points: [[0, 0], [-4, -3], [-7, -2], [-4, 1]], z: 22, h: 0.4, r: 1, group: "g1" },
    ...pot(28),
    { kind: "sphere", at: [0, 28, 13.5], radius: 2, group: "g0" },
  ],
  groups: { g2: { move: [0, 0, 6] }, g1: { move: [0, 0, 6] }, g0: { move: [0, 0, 4] } },
  mark: "g2",
};

export default figure;
