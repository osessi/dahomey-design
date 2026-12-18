import type { Figure, Part, Vec3 } from "../types";

// A browser window lying almost flat, its far edge raised: v runs toward the far edge.
const TILT = (13 * Math.PI) / 180;
const CT = Math.cos(TILT);
const ST = Math.sin(TILT);
const WW = 150;
const WV = 116;
const W3 = (u: number, v: number, h: number): Vec3 => [u, WV - v * CT - h * ST + 0, 6 + v * ST + h * CT];
const yz = (v: number, h: number): [number, number] => [W3(0, v, h)[1], W3(0, v, h)[2]];
const LIFT = 12;

const M = 8;
const G = 7;
const CW = (WW - 2 * M - 2 * G) / 3;
const CH = (WV - 17 - 7 - M - G) / 2;

const card = (col: number, row: number): Part[] => {
  const g = `c${row * 3 + col}`;
  const u0 = M + col * (CW + G);
  const v0 = M + row * (CH + G);
  const P = (u: number, v: number): Vec3 => W3(u0 + u, v0 + v, 4.2);
  return [
    { kind: "extrude", axis: "x", from: u0, to: u0 + CW, profile: [yz(v0, 1.6), yz(v0 + CH, 1.6), yz(v0 + CH, 4), yz(v0, 4)], r: 2, group: g, tone: g === "c4" ? "accent" : "base" },
    { kind: "line", closed: true, points: [P(4, CH - 4), P(CW - 4, CH - 4), P(CW - 4, CH - 20), P(4, CH - 20)], group: g },
    { kind: "line", points: [P(4, CH - 26), P(CW - 10, CH - 26)], group: g },
    { kind: "line", points: [P(4, CH - 31), P(CW - 20, CH - 31)], group: g },
    { kind: "line", closed: true, points: [P(CW - 15, 4), P(CW - 4, 4), P(CW - 4, 9), P(CW - 15, 9)], strong: true, group: g },
  ];
};

const figure: Figure = {
  slug: "online-store",
  title: "Boutique en ligne",
  description: "Un catalogue de six fiches dans une fenêtre de navigateur : la fiche sous le pointeur sort vers le visiteur.",
  category: "commerce",
  tags: ["boutique", "catalogue", "navigateur", "produits", "vitrine", "e-commerce"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "x", from: 0, to: WW, profile: [[WV, 0], [0, 0], yz(WV, 0), yz(0, 0)], r: 3 },
    { kind: "extrude", axis: "x", from: 0, to: WW, profile: [yz(0, 0), yz(WV, 0), yz(WV, 1.6), yz(0, 1.6)], r: 3 },
    { kind: "dots", points: [W3(9, WV - 8.5, 1.7), W3(15, WV - 8.5, 1.7), W3(21, WV - 8.5, 1.7)], size: 1.3 },
    { kind: "line", closed: true, points: [W3(32, WV - 5, 1.7), W3(WW - 8, WV - 5, 1.7), W3(WW - 8, WV - 12, 1.7), W3(32, WV - 12, 1.7)] },
    ...[0, 1, 2].flatMap((c) => card(c, 1)),
    ...[0, 1, 2].flatMap((c) => card(c, 0)),
  ],
  groups: Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`c${i}`, { move: [0, -ST * LIFT, CT * LIFT] as Vec3 }])),
  mark: "c4",
  spread: 0.2,
};

export default figure;
