import type { Figure, Part, Vec3 } from "../types";

// Sheets thrown on a desk mat, each turned a little about its centre.
const W = 40;
const H = 52;
const turn = (cx: number, cy: number, deg: number) => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return (u: number, v: number): [number, number] => [cx + u * c - v * s, cy + u * s + v * c];
};
const sheet = (cx: number, cy: number, deg: number, z: number, g?: string, accent = false): Part[] => {
  const T = turn(cx, cy, deg);
  const P = (u: number, v: number): Vec3 => [...T(u, v), z + 0.8];
  return [
    { kind: "slab", points: [T(-W / 2, -H / 2), T(W / 2, -H / 2), T(W / 2, H / 2), T(-W / 2, H / 2)], z, h: 0.8, r: 1.2, group: g, tone: accent ? "accent" : "base" },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [P(-13, -16 + k * 7), P(k === 4 ? 2 : 13, -16 + k * 7)], group: g })),
  ];
};

const LENS: Vec3 = [70, 80, 22];
const ring = (R: number, z: number): Vec3[] => Array.from({ length: 40 }, (_, k): Vec3 => [LENS[0] + R * Math.cos((k / 40) * Math.PI * 2), LENS[1] + R * Math.sin((k / 40) * Math.PI * 2), z]);

const figure: Figure = {
  slug: "paper-magnifier",
  title: "Loupe sur les pièces",
  description: "Des pièces jetées sur un sous-main et une loupe au-dessus : la loupe glisse vers la pile, la pièce vérifiée se soulève.",
  category: "fichiers",
  tags: ["loupe", "audit", "vérification", "documents", "recherche", "contrôle"],
  pro: false,
  parts: [
    { kind: "box", at: [6, 6, 0], size: [128, 128, 4], r: 10 },
    ...sheet(40, 36, -22, 4),
    ...sheet(88, 34, 17, 4.8),
    ...sheet(46, 82, 12, 5.6),
    ...sheet(96, 86, -18, 6.4),
    ...sheet(68, 62, 6, 7.2, "sheet", true),
    { kind: "slab", points: [[LENS[0] + 30, LENS[1] - 2.6], [LENS[0] + 66, LENS[1] - 2.6], [LENS[0] + 66, LENS[1] + 2.6], [LENS[0] + 30, LENS[1] + 2.6]], z: LENS[2] - 1.2, h: 3.2, r: 1.6, group: "lens" },
    { kind: "line", closed: true, points: ring(31, LENS[2] - 1.6), group: "lens", strong: true },
    { kind: "line", closed: true, points: ring(31, LENS[2] + 1.6), group: "lens", strong: true },
    { kind: "line", closed: true, points: ring(28.4, LENS[2] + 1.6), group: "lens" },
    { kind: "line", points: ring(22, LENS[2] + 1.6).slice(26, 34), group: "lens" },
  ],
  groups: { lens: { move: [-14, -26, 6] }, sheet: { move: [0, 0, 8] } },
  mark: "lens",
};

export default figure;
