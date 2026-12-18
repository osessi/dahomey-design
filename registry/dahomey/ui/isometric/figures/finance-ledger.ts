import type { Figure, Part } from "../types";

// An open accounts ledger: ruled columns on both pages, a ribbon, and a ruler laid across.
const page = (x0: number, g?: string): Part[] => [
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): Part => ({ kind: "line", points: [[x0 + 4, 12 + k * 9, 4.2], [x0 + 40, 12 + k * 9, 4.2]], group: g })),
  { kind: "line", points: [[x0 + 28, 8, 4.2], [x0 + 28, 84, 4.2]], group: g },
  { kind: "line", points: [[x0 + 34, 8, 4.2], [x0 + 34, 84, 4.2]], group: g },
];

const figure: Figure = {
  slug: "finance-ledger",
  title: "Grand livre",
  description: "Un grand livre de comptes ouvert, colonnes réglées et signet : la règle se soulève, la page de droite se tourne.",
  category: "finance",
  tags: ["grand livre", "comptabilité", "registre", "colonnes", "écritures", "bilan"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, -3, 0], size: [98, 98, 2], r: 3 },
    { kind: "box", at: [0, 0, 2], size: [45, 92, 2.2], r: 1.5, inset: 0.5 },
    ...page(0),
    { kind: "box", at: [47, 0, 2], size: [45, 92, 2.2], r: 1.5, inset: 0.5 },
    { kind: "box", at: [47, 0, 4.2], size: [45, 92, 0.8], r: 1.5, inset: 0.3, group: "page" },
    ...page(47, "page").map((p): Part => (p.kind === "line" ? { ...p, points: p.points.map(([x, y]) => [x, y, 5.1]) } : p)),
    { kind: "box", at: [44.4, 0, 2], size: [3.2, 92, 2.6], r: 1.2 },
    { kind: "box", at: [44, 86, 0], size: [4, 18, 0.6], r: 0.6, inset: 0.2, tone: "accent" },
    { kind: "slab", points: [[8, 56], [84, 40], [86, 47], [10, 63]], z: 6, h: 1.6, r: 1, group: "ruler", tone: "accent" },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): Part => ({ kind: "line", points: [[14 + k * 9, 61.5 - k * 1.9, 7.7], [14 + k * 9, 59 - k * 1.9, 7.7]], group: "ruler" })),
  ],
  groups: { ruler: { move: [0, 0, 10] }, page: { move: [-6, 0, 8] } },
  mark: "ruler",
};

export default figure;
