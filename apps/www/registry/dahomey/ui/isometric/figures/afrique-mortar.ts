import type { Figure, Part } from "../types";

/** A pestle held upright in the mortar, rounded at both ends. */
const pestle = (x: number, y: number, z: number, g: string): Part[] => [
  { kind: "cyl", at: [x, y, z], radius: 2.6, top: 1.8, h: 12, inset: 0.4, group: g },
  { kind: "cyl", at: [x, y, z + 12], radius: 1.8, h: 30, inset: 0.3, group: g },
  { kind: "cyl", at: [x, y, z + 42], radius: 1.8, top: 2.6, h: 10, inset: 0.4, group: g },
];

const figure: Figure = {
  slug: "afrique-mortar",
  title: "Mortier et pilons",
  description: "Un grand mortier de bois et ses deux pilons, pour l'igname pilée : le pilon sous le pointeur se lève.",
  category: "afrique",
  tags: ["mortier", "pilon", "igname pilée", "cuisine", "bois", "foufou", "bénin"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -1.5], radius: 30, h: 1.5 },
    { kind: "cyl", at: [0, 0, 0], radius: 11, top: 7.5, h: 13, rings: [[3, 10.6]], inset: 0.8 },
    { kind: "cyl", at: [0, 0, 12], radius: 7.5, top: 13, h: 22, rings: [[8, 10], [16, 12.4]], inset: 1.6, tone: "accent" },
    { kind: "panel", face: "z", at: 34, rect: [-11, -11, 11, 11], r: 11, plate: true },
    ...pestle(4, -5, 33, "p0"),
    ...pestle(-4, 5, 33.5, "p1"),
    { kind: "cyl", at: [22, 14, 0], radius: 6, top: 8, h: 5, inset: 0.6, group: "bowl" },
    { kind: "sphere", at: [22, 14, 7], radius: 4, group: "bowl" },
  ],
  groups: { p0: { move: [0, 0, 12] }, p1: { move: [0, 0, 12] }, bowl: { move: [0, 0, 5] } },
  mark: "p1",
};

export default figure;
