import type { Figure, Part } from "../types";

// Sheets leave the front slot (the +x face) and land on the output tray.
const SKEW = [[3, -2], [-2, 2], [2, 1]];

const figure: Figure = {
  slug: "printer",
  title: "Imprimante",
  description: "Une imprimante de bureau, papier vierge à l'arrière : la feuille sort par la fente et se pose sur la pile.",
  category: "bureau",
  tags: ["imprimante", "impression", "documents", "papier", "bureau", "bac"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "y", from: 14, to: 56, profile: [[4, 30], [6, 30], [-8, 58], [-10, 57]], r: 0.8, group: "feed" },
    { kind: "extrude", axis: "y", from: 16, to: 54, profile: [[8, 30], [10, 30], [-2, 54], [-4, 53]], r: 0.8 },
    { kind: "box", at: [0, 0, 0], size: [80, 70, 32], r: 7 },
    { kind: "box", at: [10, 8, 32], size: [58, 54, 4], r: 4, group: "lid" },
    { kind: "panel", face: "z", at: 36, rect: [16, 14, 62, 56], r: 2.5, group: "lid" },
    { kind: "panel", face: "x", at: 80, rect: [10, 8, 60, 13], r: 2, plate: true },
    { kind: "panel", face: "x", at: 80, rect: [6, 20, 22, 26], r: 1.5 },
    { kind: "dots", points: [[80, 10, 23], [80, 14, 23]], size: 1, level: "off" },
    { kind: "dots", points: [[80, 18, 23]], size: 1.2, level: "on" },
    { kind: "box", at: [76, 8, 3], size: [44, 54, 2], r: 3 },
    ...SKEW.map(([dx, dy], k): Part => ({ kind: "box", at: [82 + dx, 12 + dy, 5 + k * 1.3], size: [32, 46, 1], r: 1, inset: 0.3 })),
    { kind: "box", at: [82, 12, 9], size: [32, 46, 1], r: 1, inset: 0.3, group: "out", tone: "accent" },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [[88 + k * 4.5, 18, 10.1], [88 + k * 4.5, k === 4 ? 36 : 52, 10.1]], group: "out" })),
  ],
  groups: { out: { move: [10, 0, 14] }, feed: { move: [0, 0, 8] }, lid: { move: [0, 0, 6] } },
  mark: "out",
};

export default figure;
