import type { Figure, Part, Vec3 } from "../types";

// A double helix: two strands of beads turning around a vertical axis, joined by rungs.
const N = 11;
const R = 12;
const rungs = Array.from({ length: N }, (_, k) => {
  const a = k * 0.6;
  const z = 6 + k * 7;
  const p: Vec3 = [R * Math.cos(a), R * Math.sin(a), z];
  const q: Vec3 = [-R * Math.cos(a), -R * Math.sin(a), z];
  return { k, p, q, g: `s${Math.min(2, Math.floor(k / 4))}` };
});

// Paint far beads first: depth is x + y, so each rung is split into its far and near bead.
const parts: Part[] = rungs.flatMap(({ k, p, q, g }): Part[] => {
  const [far, near] = p[0] + p[1] < q[0] + q[1] ? [p, q] : [q, p];
  return [
    { kind: "sphere", at: far, radius: 2.6, group: g },
    { kind: "line", points: [far, near], group: g },
    { kind: "sphere", at: near, radius: 2.6, group: g, tone: k === 5 ? "accent" : "base" },
  ];
});

const figure: Figure = {
  slug: "sante-dna",
  title: "Double hélice d'ADN",
  description: "Une double hélice d'ADN sur son socle, brins de perles reliés par des barreaux : le segment sous le pointeur s'écarte.",
  category: "sante",
  tags: ["adn", "génétique", "hélice", "biologie", "recherche", "santé", "gène"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 24, h: 3 },
    { kind: "cyl", at: [0, 0, 0], radius: 1, h: 6, inset: 0.2 },
    { kind: "line", points: rungs.map((r) => r.p) },
    { kind: "line", points: rungs.map((r) => r.q) },
    ...parts,
  ],
  groups: { s0: { move: [4, -4, 0] }, s1: { move: [4, -4, 0] }, s2: { move: [4, -4, 0] } },
  mark: "s1",
};

export default figure;
