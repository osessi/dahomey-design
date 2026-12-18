import type { Figure, Part } from "../types";

const dolly = (x: number, uld: string, accent = false): Part[] => [
  { kind: "cyl", axis: "y", at: [x + 5, -1, 3], radius: 3, h: 2, inset: 0.6 },
  { kind: "cyl", axis: "y", at: [x + 27, -1, 3], radius: 3, h: 2, inset: 0.6 },
  { kind: "box", at: [x, 0, 4], size: [32, 26, 3], r: 1 },
  { kind: "extrude", axis: "y", from: 1, to: 25, profile: [[x + 1, 7], [x + 31, 7], [x + 31, 31], [x + 11, 31], [x + 1, 21]], r: 1.5, group: uld, ...(accent ? { tone: "accent" as const } : {}) },
  ...[x + 8, x + 16, x + 24].map((u): Part => ({ kind: "line", points: [[u, 25, 8.5], [u, 25, 29.5]], group: uld })),
  { kind: "line", points: [[x + 2.5, 25, 14], [x + 29.5, 25, 14]], group: uld },
  { kind: "line", points: [[x + 2.5, 25, 21], [x + 29.5, 25, 21]], group: uld },
  { kind: "cyl", axis: "y", at: [x + 5, 25, 3], radius: 3, h: 2, inset: 0.6 },
  { kind: "cyl", axis: "y", at: [x + 27, 25, 3], radius: 3, h: 2, inset: 0.6 },
];

const figure: Figure = {
  slug: "logistique-air-cargo",
  title: "Fret aérien",
  description: "Deux conteneurs avion sur leurs chariots, tirés par un tracteur de piste : le conteneur choisi se soulève.",
  category: "logistique",
  tags: ["fret aérien", "aéroport", "conteneur", "uld", "piste", "cargo", "avion"],
  pro: false,
  parts: [
    ...dolly(0, "a"),
    { kind: "line", points: [[32, 13, 5], [36, 13, 5]], strong: true },
    ...dolly(36, "b", true),
    { kind: "line", points: [[68, 13, 5], [73, 13, 5]], strong: true },
    { kind: "cyl", axis: "y", at: [79, 1, 4], radius: 4, h: 3, inset: 0.8, group: "tug" },
    { kind: "cyl", axis: "y", at: [93, 1, 4], radius: 4, h: 3, inset: 0.8, group: "tug" },
    { kind: "box", at: [73, 3, 3], size: [26, 20, 8], r: 2, group: "tug" },
    { kind: "box", at: [76, 7, 11], size: [6, 12, 7], r: 1, group: "tug" },
    { kind: "line", points: [[90, 8, 11], [87, 12, 17]], strong: true, group: "tug" },
    { kind: "cyl", axis: "y", at: [79, 21, 4], radius: 4, h: 3, inset: 0.8, group: "tug" },
    { kind: "cyl", axis: "y", at: [93, 21, 4], radius: 4, h: 3, inset: 0.8, group: "tug" },
  ],
  groups: { a: { move: [0, 0, 9] }, b: { move: [0, 0, 10] }, tug: { move: [8, 0, 0] } },
  mark: "b",
};

export default figure;
