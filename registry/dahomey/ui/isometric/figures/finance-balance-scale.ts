import type { Figure, Part, Vec3 } from "../types";

// A two-pan balance, beam along x: coins on the left pan, a note on the right.
const PAN_L: Vec3 = [-34, 0, 26];
const PAN_R: Vec3 = [34, 0, 26];
const strings = (c: Vec3, g: string): Part[] =>
  [0, 1, 2].map((k): Part => {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    return { kind: "line", points: [[c[0], c[1], 58], [c[0] + 13 * Math.cos(a), c[1] + 13 * Math.sin(a), c[2] + 2]], ends: [null, g] };
  });
const pan = (c: Vec3, g: string): Part[] => [
  { kind: "cyl", at: [c[0], c[1], c[2]], radius: 14, top: 15, h: 2.4, inset: 1, group: g },
];

const figure: Figure = {
  slug: "finance-balance-scale",
  title: "Balance des comptes",
  description: "Une balance à deux plateaux, des pièces d'un côté et un billet de l'autre : le plateau choisi descend sous son poids.",
  category: "finance",
  tags: ["balance", "équilibre", "budget", "comptes", "dépenses", "recettes"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 16, top: 12, h: 4 },
    { kind: "cyl", at: [0, 0, 4], radius: 2.4, h: 56 },
    { kind: "box", at: [-36, -1.6, 58], size: [72, 3.2, 3], r: 1.4 },
    { kind: "sphere", at: [0, 0, 63], radius: 3.6 },
    ...strings(PAN_L, "left"),
    ...pan(PAN_L, "left"),
    ...[0, 1, 2].map((i): Part => ({ kind: "cyl", at: [PAN_L[0] - 2, PAN_L[1] + 1, PAN_L[2] + 2.4 + i * 2.6], radius: 5.5, h: 2.3, inset: 0.6, group: "left", tone: i === 2 ? "accent" : "base" })),
    ...strings(PAN_R, "right"),
    ...pan(PAN_R, "right"),
    { kind: "slab", points: [[PAN_R[0] - 10, PAN_R[1] - 6], [PAN_R[0] + 8, PAN_R[1] - 9], [PAN_R[0] + 10, PAN_R[1] + 4], [PAN_R[0] - 8, PAN_R[1] + 7]], z: PAN_R[2] + 2.4, h: 2, r: 1, group: "right" },
  ],
  groups: { left: { move: [0, 0, -8] }, right: { move: [0, 0, -8] } },
  mark: "left",
};

export default figure;
