import type { Figure, Part } from "../types";

// A software package: a closed crate, its lid hiding the modules packed inside, a tag on a string.
const modules: [number, number][] = [
  [5, 5],
  [5, 19],
  [19, 5],
  [19, 19],
];

const figure: Figure = {
  slug: "code-package",
  title: "Paquet logiciel",
  description: "Un paquet logiciel et son étiquette : le couvercle se lève sur les modules rangés dedans, l'étiquette se balance.",
  category: "code",
  tags: ["paquet", "package", "dépendance", "npm", "module", "bibliothèque"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [36, 36, 28], r: 2 },
    { kind: "line", points: [[36, 18, 0], [36, 18, 28]], strong: true },
    { kind: "line", points: [[18, 36, 0], [18, 36, 28]], strong: true },
    { kind: "panel", face: "z", at: 28, rect: [1.5, 1.5, 34.5, 34.5], r: 1, plate: true },
    ...modules.map(([x, y], i): Part => ({ kind: "box", at: [x, y, 28], size: [12, 12, 5], r: 1.5, tone: i === 3 ? "accent" : "base" })),
    { kind: "box", at: [-1, -1, 27], size: [38, 38, 7], r: 2.5, group: "lid" },
    { kind: "line", points: [[37, 18, 27], [37, 18, 34]], group: "lid", strong: true },
    { kind: "line", points: [[18, 37, 27], [18, 37, 34]], group: "lid", strong: true },
    { kind: "line", points: [[36.5, 30, 24], [44, 34, 14]], ends: [null, "tag"] },
    { kind: "slab", points: [[42, 30], [50, 30], [50, 38], [42, 38], [40, 34]], z: 10, h: 1, r: 1, group: "tag" },
  ],
  groups: { lid: { move: [0, 0, 16] }, tag: { move: [3, 2, -3] } },
  mark: "lid",
};

export default figure;
