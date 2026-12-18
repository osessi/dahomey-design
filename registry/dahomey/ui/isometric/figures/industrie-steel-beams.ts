import type { Figure, Part } from "../types";

const L = 60;
const beam = (y: number, z: number, group?: string, accent = false): Part[] => {
  const g = group ? { group } : {};
  const tone = accent ? { tone: "accent" as const } : {};
  return [
    { kind: "box", at: [0, y, z], size: [L, 10, 1.6], r: 0.4, inset: 0.3, ...g },
    { kind: "box", at: [0, y + 4.2, z + 1.6], size: [L, 1.6, 7.8], r: 0.3, inset: 0.3, ...g, ...tone },
    { kind: "box", at: [0, y, z + 9.4], size: [L, 10, 1.6], r: 0.4, inset: 0.3, ...g },
  ];
};

const figure: Figure = {
  slug: "industrie-steel-beams",
  title: "Poutrelles d'acier",
  description: "Un lot de poutrelles en I sur cales : la poutre élinguée monte au crochet, une autre glisse hors du lot.",
  category: "industrie",
  tags: ["poutrelle", "acier", "métal", "charpente", "btp", "levage", "élingue"],
  pro: false,
  parts: [
    ...[8, 48].map((x): Part => ({ kind: "box", at: [x, -2, 0], size: [5, 38, 4], r: 0.8 })),
    ...beam(0, 4),
    ...beam(12, 4, "slide"),
    ...beam(24, 4),
    ...beam(6, 15),
    ...beam(18, 15, "lift", true),
    { kind: "line", points: [[14, 23, 26], [30, 23, 46]], group: "lift" },
    { kind: "line", points: [[46, 23, 26], [30, 23, 46]], group: "lift" },
    { kind: "cyl", at: [30, 23, 46], radius: 2.2, h: 4, inset: 0.5, group: "lift" },
    { kind: "line", points: [[30, 23, 50], [30, 23, 62]], strong: true, group: "lift" },
  ],
  groups: { lift: { move: [0, 0, 14] }, slide: { move: [14, 0, 0] } },
  mark: "lift",
};

export default figure;
