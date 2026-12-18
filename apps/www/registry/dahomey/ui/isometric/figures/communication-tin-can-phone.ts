import type { Figure, Part } from "../types";

// Two tin cans on two posts, a taut string between them: lift one and the string follows.
const can = (x: number, y: number, g: string, accent = false): Part[] => [
  { kind: "cyl", at: [x, y, 30], radius: 8, h: 16, inset: 1.2, group: g, tone: accent ? "accent" : "base" },
  ...[34, 42].map((z): Part => ({ kind: "line", points: Array.from({ length: 13 }, (_, k): [number, number, number] => {
    const a = -Math.PI / 4 + (Math.PI * k) / 12;
    return [x + 8 * Math.cos(a), y + 8 * Math.sin(a), z];
  }), group: g })),
];

const figure: Figure = {
  slug: "communication-tin-can-phone",
  title: "Téléphone à ficelle",
  description: "Deux boîtes de conserve reliées par une ficelle : soulève une boîte, la ficelle se tend et la suit.",
  category: "communication",
  tags: ["ficelle", "boîtes", "jeu", "lien", "appel", "simplicité"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -86, -3], size: [32, 112, 3], r: 4 },
    { kind: "box", at: [-6, -76, 0], size: [12, 12, 30], r: 1.5 },
    ...can(0, -70, "far"),
    { kind: "line", points: [[0, -70, 46], [0, 4, 46]], strong: true, ends: ["far", "near"] },
    { kind: "box", at: [-6, -2, 0], size: [12, 12, 30], r: 1.5 },
    ...can(0, 4, "near", true),
  ],
  groups: { near: { move: [0, 6, 14] }, far: { move: [0, -4, 18] } },
  mark: "near",
};

export default figure;
