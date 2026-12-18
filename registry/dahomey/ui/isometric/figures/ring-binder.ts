import type { Figure, Part, Vec3 } from "../types";

// An open binder lying flat, its spine along y at x = 50.
const RINGS = [22, 60, 98];
const ring = (y: number): Vec3[] => {
  const pts: Vec3[] = [];
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI * (k / 12);
    pts.push([50 - 6 * Math.cos(a), y, 4 + 7 * Math.sin(a)]);
  }
  return pts;
};
// The divider stands up on the rings, leaning left at 58°.
const C = Math.cos((58 * Math.PI) / 180);
const S = Math.sin((58 * Math.PI) / 180);
const lean = (d: number, n = 0): [number, number] => [44 - d * C - n * S, 6 + d * S + n * C];

const figure: Figure = {
  slug: "ring-binder",
  title: "Classeur à anneaux",
  description: "Un classeur à anneaux ouvert à plat, ses intercalaires à onglets : l'intercalaire levé se redresse, la feuille se soulève.",
  category: "bureau",
  tags: ["classeur", "anneaux", "intercalaires", "dossier", "preuves", "archives"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [48, 120, 2.4], r: 3 },
    { kind: "box", at: [4, 4, 2.4], size: [40, 112, 1.2], r: 1.5, inset: 0.5 },
    { kind: "extrude", axis: "y", from: 6, to: 114, profile: [lean(0), lean(0, 1.2), lean(46, 1.2), lean(46)], r: 0.8, group: "divider" },
    { kind: "extrude", axis: "y", from: 84, to: 98, profile: [lean(46), lean(46, 1.2), lean(52, 1.2), lean(52)], r: 0.8, group: "divider", tone: "accent" },
    ...[0, 1, 2, 3, 4].map((k): Part => {
      const [x, z] = lean(12 + k * 6, 1.3);
      return { kind: "line", points: [[x, 18, z], [x, k === 4 ? 70 : 102, z]], group: "divider" };
    }),
    { kind: "box", at: [48, 0, 0], size: [4, 120, 2.4], r: 1 },
    { kind: "box", at: [52, 0, 0], size: [48, 120, 2.4], r: 3 },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "box", at: [54, 3 + k * 0.4, 2.4 + k * 1.1], size: [41, 114, 1.1], r: 1.5, inset: 0.4 })),
    ...[[8, 0], [30, 1], [52, 2], [74, 3]].map(([y, k]): Part => ({ kind: "box", at: [95, y, 2.4 + k * 1.1], size: [4.5, 14, 1.1], r: 0.8, inset: 0.3 })),
    { kind: "box", at: [54, 4.6, 6.8], size: [41, 113, 1], r: 1.5, inset: 0.4, group: "sheet" },
    ...[0, 1, 2, 3, 4, 5, 6].map((k): Part => ({ kind: "line", points: [[62, 22 + k * 11, 7.9], [k === 6 ? 74 : 88, 22 + k * 11, 7.9]].map(([x, y, z]) => [x, y, z] as Vec3), group: "sheet" })),
    ...RINGS.map((y): Part => ({ kind: "line", points: ring(y), strong: true })),
  ],
  groups: { divider: { move: [8, 0, 10] }, sheet: { move: [0, 0, 8] } },
  mark: "divider",
};

export default figure;
