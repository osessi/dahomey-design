import type { Figure, Part } from "../types";

const door = (x: number, group: string, accent = false): Part[] => [
  { kind: "panel", face: "y", at: 46, rect: [x, 2, x + 12, 16], r: 0.8, plate: true },
  { kind: "panel", face: "y", at: 46.2, rect: [x + 0.4, 2.3, x + 11.6, 15.7], r: 0.6, plate: true, strong: true, group, ...(accent ? { tone: "accent" as const } : {}) },
  ...[6, 9.5, 13].map((z): Part => ({ kind: "line", points: [[x + 1.5, 46.2, z], [x + 10.5, 46.2, z]], group })),
];

const figure: Figure = {
  slug: "logistique-warehouse",
  title: "Entrepôt",
  description: "Un entrepôt à quatre portes de quai : la porte sous le pointeur s'ouvre, ses voisines suivent un peu.",
  category: "logistique",
  tags: ["entrepôt", "hangar", "stockage", "plateforme", "logistique", "bâtiment"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [96, 70, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [84, 46, 26], r: 1.5 },
    { kind: "extrude", axis: "x", from: -1, to: 85, profile: [[-1.5, 25], [47.5, 25], [23, 36]], r: 0.8, ridges: [2] },
    { kind: "panel", face: "y", at: 46, rect: [4, 20, 80, 23], r: 0.6 },
    ...door(6, "a"),
    ...door(26, "b"),
    ...door(46, "c", true),
    ...door(66, "d"),
    { kind: "panel", face: "x", at: 84, rect: [18, 2, 28, 16], r: 0.8, plate: true, strong: true },
    ...[10, 18, 26, 34, 42, 50, 58, 66, 74].map((x): Part => ({ kind: "line", points: [[x, 50, 0], [x, 60, 0]] })),
  ],
  groups: { a: { move: [0, 0, 9] }, b: { move: [0, 0, 9] }, c: { move: [0, 0, 9] }, d: { move: [0, 0, 9] } },
  mark: "c",
  spread: 0.3,
};

export default figure;
