import type { Figure, Part, Vec3 } from "../types";

const values = [10, 18, 14, 26, 22, 32];
const pts: Vec3[] = values.map((v, k) => [6 + k * 11, 30, 3 + v]);

const figure: Figure = {
  slug: "line-chart",
  title: "Courbe de croissance",
  description: "Une courbe dressée au-dessus de sa grille : le point sous le pointeur s'allume, l'étiquette se lève.",
  category: "graphiques",
  tags: ["courbe", "croissance", "tendance", "graphique", "statistiques", "ventes", "évolution"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [66, 44, 3], r: 3 },
    ...[10, 20, 30, 40].map((y): Part => ({ kind: "line", points: [[3, y, 3], [63, y, 3]] })),
    ...pts.map((p): Part => ({ kind: "line", points: [[p[0], p[1], 3], p] })),
    { kind: "line", points: pts, strong: true, tone: "accent" },
    ...pts.map((p, k): Part => ({ kind: "sphere", at: p, radius: 2.4, group: `v${k}` })),
    { kind: "box", at: [4, 36, 3], size: [16, 6, 2], r: 1.5, inset: 0.6, group: "tag", tone: "accent" },
    { kind: "box", at: [24, 36, 3], size: [12, 6, 2], r: 1.5, inset: 0.6, group: "tag2" },
  ],
  groups: {
    tag: { move: [0, 0, 6] },
    tag2: { move: [0, 0, 6] },
    ...Object.fromEntries(pts.map((_, k) => [`v${k}`, { move: [0, 0, 0] }])),
  },
  mark: "v5",
};

export default figure;
