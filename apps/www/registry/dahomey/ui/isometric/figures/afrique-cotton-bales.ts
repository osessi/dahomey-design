import type { Figure, Part } from "../types";

/** A pressed cotton bale with its steel straps. */
function bale(x: number, y: number, z: number, g: string, accent = false): Part[] {
  const w = 26;
  const d = 16;
  const h = 14;
  return [
    { kind: "box", at: [x, y, z], size: [w, d, h], r: 3, group: g, tone: accent ? "accent" : "base" },
    ...[6, 13, 20].map((u): Part => ({ kind: "line", points: [[x + u, y + d, z], [x + u, y + d, z + h], [x + u, y, z + h]], group: g })),
  ];
}

// A cotton boll: a cluster of small white balls on a stem.
const boll = (x: number, y: number, h: number): Part[] => [
  { kind: "line", points: [[x, y, 0], [x, y, h]], strong: true },
  { kind: "sphere", at: [x - 1.5, y, h + 1.5], radius: 2.4, group: "plant" },
  { kind: "sphere", at: [x + 1.5, y + 1, h + 1.5], radius: 2.4, group: "plant" },
  { kind: "sphere", at: [x, y - 1, h + 3.2], radius: 2.4, group: "plant" },
];

const figure: Figure = {
  slug: "afrique-cotton-bales",
  title: "Balles de coton",
  description: "Des balles de coton cerclées sur leur palette et des cotonniers en fleur : la balle sous le pointeur se soulève.",
  category: "afrique",
  tags: ["coton", "balle", "cotonnier", "agriculture", "récolte", "export", "bénin"],
  pro: false,
  parts: [
    { kind: "box", at: [-2, -2, 0], size: [58, 38, 4], r: 1 },
    ...bale(0, 0, 4, "b0"),
    ...bale(28, 0, 4, "b1"),
    ...bale(0, 18, 4, "b2"),
    ...bale(28, 18, 4, "b3"),
    ...bale(14, 9, 18, "b4", true),
    ...boll(66, 4, 16),
    ...boll(64, 18, 12),
    ...boll(72, 28, 18),
  ],
  groups: { b4: { move: [0, 0, 8] }, b0: { move: [-6, 0, 0] }, b1: { move: [6, 0, 0] }, b3: { move: [6, 0, 0] }, b2: { move: [0, 6, 0] }, plant: { move: [0, 0, 3] } },
  mark: "b4",
};

export default figure;
