import type { Figure, Part } from "../types";

const shelves = [0, 26];
// Boxes on each shelf: [shelf, y, width, height, group].
const boxes: [number, number, number, number, string | undefined][] = [
  [0, 3, 16, 20, "a0"],
  [0, 21, 16, 20, undefined],
  [0, 39, 16, 18, "a1"],
  [1, 3, 16, 20, "a2"],
  [1, 21, 16, 16, "a3"],
  [1, 39, 16, 20, undefined],
];

const figure: Figure = {
  slug: "fichiers-archive-shelves",
  title: "Rayonnage d'archives",
  description: "Un rayonnage chargé de boîtes d'archives : la boîte sous le pointeur sort de l'étagère.",
  category: "fichiers",
  tags: ["archives", "rayonnage", "étagère", "boîtes", "stockage", "conservation"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [30, 2.5, 54], r: 1 },
    ...shelves.flatMap((z, s): Part[] => [
      { kind: "box", at: [0, 0, z], size: [30, 60, 2.5], r: 1 },
      ...boxes
        .filter(([k]) => k === s)
        .flatMap(([, y, w, h, g], i): Part[] => [
          { kind: "box", at: [3, y, z + 2.5], size: [24, w, h], r: 1.2, group: g, tone: g === "a2" ? "accent" : "base" },
          { kind: "panel", face: "x", at: 27, rect: [y + 3, z + h - 9, y + w - 3, z + h - 4], r: 1, plate: true, group: g },
          { kind: "panel", face: "x", at: 27, rect: [y + w / 2 - 3, z + 5, y + w / 2 + 3, z + 8], r: 1.5, group: g, strong: i === 0 },
        ]),
    ]),
    { kind: "box", at: [0, 0, 52], size: [30, 60, 2.5], r: 1 },
    { kind: "box", at: [0, 57.5, 0], size: [30, 2.5, 54], r: 1 },
  ],
  groups: { a0: { move: [12, 0, 0] }, a1: { move: [12, 0, 0] }, a2: { move: [12, 0, 0] }, a3: { move: [12, 0, 0] } },
  mark: "a2",
};

export default figure;
