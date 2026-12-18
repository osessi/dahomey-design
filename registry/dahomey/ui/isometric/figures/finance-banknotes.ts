import type { Figure, Part } from "../types";

// Bundles of notes held by a paper band, stacked two by two; a loose note on top.
const bundle = (x: number, y: number, z: number, g?: string, accent = false): Part[] => [
  { kind: "box", at: [x, y, z], size: [56, 28, 8], r: 1.2, inset: 0.6, group: g, tone: accent ? "accent" : "base" },
  ...[2.6, 5.2].map((dz): Part => ({ kind: "line", points: [[x + 56, y + 1, z + dz], [x + 56, y + 27, z + dz]], group: g })),
  { kind: "box", at: [x + 22, y - 0.4, z - 0.4], size: [12, 28.8, 8.8], r: 0.8, inset: 0.3, group: g },
  { kind: "line", closed: true, points: Array.from({ length: 16 }, (_, k): [number, number, number] => [x + 10 + 5 * Math.cos((k / 16) * Math.PI * 2), y + 14 + 7 * Math.sin((k / 16) * Math.PI * 2), z + 8.1]), group: g },
];

const figure: Figure = {
  slug: "finance-banknotes",
  title: "Liasses de billets",
  description: "Des liasses de billets cerclées d'une bande : la liasse du dessus se soulève, le billet libre s'envole un peu.",
  category: "finance",
  tags: ["billets", "liasses", "espèces", "argent", "trésorerie", "paiement"],
  pro: false,
  parts: [
    ...bundle(0, 0, 0),
    ...bundle(0, 0, 8.4),
    ...bundle(4, 32, 0),
    ...bundle(4, 32, 8.4),
    ...bundle(2, 16, 16.8, "top", true),
    { kind: "slab", points: [[66, 18], [116, 8], [122, 34], [72, 44]], z: 0, h: 0.8, r: 1, group: "note" },
    { kind: "line", closed: true, points: Array.from({ length: 16 }, (_, k): [number, number, number] => [104 + 4.5 * Math.cos((k / 16) * Math.PI * 2), 22 + 6 * Math.sin((k / 16) * Math.PI * 2), 0.9]), group: "note" },
  ],
  groups: { top: { move: [0, 0, 10] }, note: { move: [0, 0, 8] } },
  mark: "top",
};

export default figure;
