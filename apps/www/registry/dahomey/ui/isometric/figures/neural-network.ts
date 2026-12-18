import type { Figure, Part, Vec3 } from "../types";

// Three layers of nodes along x; each node is a puck on the board.
const layers = [
  [10, 30, 50],
  [0, 20, 40, 60],
  [20, 40],
];
const nodes = layers.flatMap((ys, l) => ys.map((y, i) => ({ id: `n${l}${i}`, l, p: [l * 32, y, 8] as Vec3 })));

const edges: Part[] = nodes
  .filter((a) => a.l < 2)
  .flatMap((a) => nodes.filter((b) => b.l === a.l + 1).map((b): Part => ({ kind: "line", points: [a.p, b.p], ends: [a.id, b.id] })));

const figure: Figure = {
  slug: "neural-network",
  title: "Réseau de neurones",
  description: "Un réseau de neurones en trois couches : le neurone sous le pointeur monte, ses liaisons le suivent.",
  category: "ia",
  tags: ["réseau de neurones", "neurone", "apprentissage", "deep learning", "ia", "modèle"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -12, 0], size: [88, 84, 4], r: 4 },
    ...edges,
    ...nodes
      .slice()
      .sort((a, b) => a.p[0] + a.p[1] - (b.p[0] + b.p[1]))
      .map((n): Part => ({ kind: "cyl", at: [n.p[0], n.p[1], 4], radius: 5, h: 4, inset: 1, group: n.id, tone: n.l === 1 ? "accent" : "base" })),
  ],
  groups: Object.fromEntries(nodes.map((n) => [n.id, { move: [0, 0, 10] }])),
  mark: "n11",
  spread: 0.25,
};

export default figure;
