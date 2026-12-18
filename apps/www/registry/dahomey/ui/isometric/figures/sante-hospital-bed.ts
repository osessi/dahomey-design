import type { Figure, Part } from "../types";

const caster = (x: number, y: number): Part[] => [
  { kind: "cyl", at: [x, y, 3], radius: 0.9, h: 8, inset: 0.2 },
  { kind: "cyl", axis: "y", at: [x, y - 1, 2], radius: 2, h: 2, inset: 0.3 },
];

const figure: Figure = {
  slug: "sante-hospital-bed",
  title: "Lit d'hôpital",
  description: "Un lit médicalisé à barrières et son oreiller : la barrière se lève, l'oreiller se gonfle, la tablette glisse.",
  category: "sante",
  tags: ["lit médicalisé", "hôpital", "chambre", "patient", "soins", "santé", "hospitalisation"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -10, -2], size: [96, 52, 2], r: 3 },
    ...caster(2, 2),
    ...caster(72, 2),
    { kind: "box", at: [-2, 0, 10], size: [4, 32, 30], r: 1.5 },
    { kind: "box", at: [0, 1, 10], size: [76, 30, 5], r: 1.5 },
    { kind: "box", at: [2, 2, 15], size: [72, 28, 7], r: 3 },
    { kind: "box", at: [5, 5, 22], size: [14, 22, 5], r: 2.5, group: "pillow" },
    { kind: "box", at: [24, 2, 22], size: [50, 28, 2], r: 2, tone: "accent" },
    { kind: "box", at: [74, 0, 10], size: [4, 32, 20], r: 1.5 },
    ...caster(2, 30),
    ...caster(72, 30),
    { kind: "line", points: [[8, 32, 16], [8, 32, 30], [56, 32, 30], [56, 32, 16]], strong: true, group: "rail" },
    { kind: "line", points: [[8, 32, 23], [56, 32, 23]], group: "rail" },
    { kind: "box", at: [88, 4, 0], size: [10, 16, 2], r: 1 },
    { kind: "cyl", at: [93, 12, 2], radius: 1, h: 30, inset: 0.2 },
    { kind: "box", at: [62, 6, 32], size: [34, 12, 2], r: 1, group: "table" },
  ],
  groups: { rail: { move: [0, 0, 6] }, pillow: { move: [0, 0, 4] }, table: { move: [-12, 0, 0] } },
  mark: "rail",
};

export default figure;
