import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-scanner",
  title: "Scanner à plat",
  description: "Un scanner à plat : le capot se relève sur la vitre, le document glisse hors du scanner.",
  category: "fichiers",
  tags: ["scanner", "numérisation", "document", "copie", "dématérialisation", "bureau"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [46, 62, 9], r: 2.5 },
    { kind: "panel", face: "z", at: 9, rect: [4, 4, 40, 50], r: 1.5, plate: true },
    { kind: "box", at: [8, 10, 9], size: [28, 34, 0.8], r: 0.8, inset: 0.3, group: "doc" },
    ...[16, 21, 26, 31].map((y, k): Part => ({ kind: "line", points: [[12, y, 9.8], [k === 0 ? 24 : 32, y, 9.8]], group: "doc" })),
    { kind: "panel", face: "x", at: 46, rect: [52, 3, 59, 6], r: 1.5, strong: true, tone: "accent" },
    { kind: "dots", points: [[46, 55.5, 4.5]], level: "on", size: 1.3 },
    { kind: "box", at: [0, 0, 9], size: [46, 54, 3.5], r: 2.2, group: "lid", tone: "accent" },
    { kind: "panel", face: "x", at: 46, rect: [18, 9.8, 36, 11.6], r: 0.9, group: "lid" },
  ],
  groups: { lid: { move: [0, 0, 16] }, doc: { move: [20, 0, 0] } },
  mark: "lid",
};

export default figure;
