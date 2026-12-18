import type { Figure, Part } from "../types";

// A small city car along x, its near side facing +y, a suitcase on the roof rack.
const wheel = (x: number, y: number): Part[] => [
  { kind: "cyl", axis: "y", at: [x, y, 7], radius: 7, h: 4, inset: 1 },
  { kind: "cyl", axis: "y", at: [x, y + 4, 7], radius: 3, h: 0.6, inset: 0.4 },
];

const figure: Figure = {
  slug: "transport-car",
  title: "Voiture citadine",
  description: "Une petite voiture et sa galerie : la valise se soulève de la galerie, la portière s'entrouvre.",
  category: "transport",
  tags: ["voiture", "auto", "route", "trajet", "véhicule", "citadine"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -8, -2], size: [96, 50, 2], r: 3 },
    ...wheel(16, -1),
    ...wheel(58, -1),
    { kind: "box", at: [0, 0, 5], size: [76, 34, 15], r: 6 },
    { kind: "extrude", axis: "y", from: 2, to: 32, profile: [[14, 20], [58, 20], [50, 35], [22, 35]], r: 3 },
    { kind: "line", closed: true, points: [[20, 32.1, 22], [35, 32.1, 22], [35, 32.1, 33], [24, 32.1, 33]] },
    { kind: "line", closed: true, points: [[38, 32.1, 22], [55, 32.1, 22], [48, 32.1, 33], [38, 32.1, 33]] },
    { kind: "panel", face: "x", at: 76, rect: [4, 10, 10, 14], r: 1.5, plate: true },
    { kind: "panel", face: "x", at: 76, rect: [24, 10, 30, 14], r: 1.5, plate: true },
    { kind: "panel", face: "x", at: 76, rect: [12, 7, 22, 9], r: 0.8 },
    ...[26, 44].map((x): Part => ({ kind: "box", at: [x, 6, 35], size: [2, 22, 2], r: 0.8, inset: 0.3 })),
    { kind: "box", at: [24, 8, 37], size: [26, 18, 9], r: 2, group: "bag", tone: "accent" },
    { kind: "box", at: [33, 15, 46], size: [8, 4, 2], r: 0.8, inset: 0.3, group: "bag" },
    { kind: "box", at: [38, 34, 7], size: [18, 2, 13], r: 1.5, inset: 0.5, group: "door" },
    { kind: "panel", face: "y", at: 36, rect: [42, 15, 48, 16.5], r: 0.6, group: "door", strong: true },
    ...wheel(16, 31),
    ...wheel(58, 31),
  ],
  groups: { bag: { move: [0, 0, 10] }, door: { move: [0, 6, 0] } },
  mark: "bag",
};

export default figure;
