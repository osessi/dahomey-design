import type { Figure, Part } from "../types";

// A bank in the classical style, facing +y: steps, four columns, an architrave and a pediment.
const figure: Figure = {
  slug: "finance-bank",
  title: "Banque",
  description: "Une banque à colonnes, son fronton et ses marches : le fronton se soulève, la porte s'ouvre vers le visiteur.",
  category: "finance",
  tags: ["banque", "institution", "colonnes", "agence", "crédit", "finance"],
  pro: false,
  parts: [
    { kind: "box", at: [-8, -4, 0], size: [96, 74, 3], r: 2 },
    { kind: "box", at: [-4, -2, 3], size: [88, 68, 3], r: 1.5 },
    { kind: "box", at: [0, 0, 6], size: [80, 62, 3], r: 1.5 },
    { kind: "box", at: [6, 0, 9], size: [68, 40, 40], r: 1.5 },
    { kind: "box", at: [32, 36, 9], size: [16, 4, 24], r: 1, group: "door" },
    { kind: "panel", face: "y", at: 40, rect: [34, 11, 46, 31], r: 0.8, group: "door" },
    ...[10, 28, 52, 70].map((x): Part => ({ kind: "cyl", at: [x, 52, 9], radius: 4, h: 40, inset: 0.8 })),
    ...[10, 28, 52, 70].map((x): Part => ({ kind: "box", at: [x - 5.5, 46.5, 9], size: [11, 11, 2.4], r: 0.8, inset: 0.4 })),
    { kind: "box", at: [-2, -2, 49], size: [84, 62, 6], r: 1.5, group: "roof" },
    { kind: "panel", face: "y", at: 60, rect: [4, 51, 76, 53], r: 1, group: "roof" },
    { kind: "box", at: [0, 0, 55], size: [80, 52, 3], r: 1.5, group: "roof" },
    { kind: "extrude", axis: "y", from: 52, to: 60, profile: [[-4, 55], [84, 55], [40, 72]], r: 1.5, group: "roof", tone: "accent" },
    { kind: "line", closed: true, points: Array.from({ length: 20 }, (_, k): [number, number, number] => [40 + 5 * Math.cos((k / 20) * Math.PI * 2), 60.1, 62 + 5 * Math.sin((k / 20) * Math.PI * 2)]), group: "roof" },
  ],
  groups: { roof: { move: [0, 0, 10] }, door: { move: [0, 8, 0] } },
  mark: "roof",
};

export default figure;
