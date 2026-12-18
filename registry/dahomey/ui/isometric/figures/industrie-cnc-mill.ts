import type { Figure } from "../types";

const figure: Figure = {
  slug: "industrie-cnc-mill",
  title: "Fraiseuse CNC",
  description: "Une fraiseuse à commande numérique : la broche descend sur le bloc, la table glisse sur ses rails.",
  category: "industrie",
  tags: ["cnc", "fraiseuse", "usinage", "machine-outil", "atelier", "métal", "précision"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [48, 36, 12], r: 1.5 },
    { kind: "box", at: [0, 9, 12], size: [12, 18, 46], r: 1.5 },
    { kind: "line", points: [[16, 3, 12], [44, 3, 12]] },
    { kind: "line", points: [[16, 33, 12], [44, 33, 12]] },
    { kind: "box", at: [16, 4, 12], size: [28, 28, 4], r: 1, group: "table" },
    ...[10, 18, 26].map((y) => ({ kind: "line" as const, points: [[17, y, 16], [43, y, 16]] as [number, number, number][], group: "table" })),
    { kind: "box", at: [24, 10, 16], size: [14, 16, 7], r: 0.8, group: "table", tone: "accent" },
    { kind: "box", at: [6, 10, 40], size: [26, 16, 14], r: 2, group: "spindle" },
    { kind: "cyl", at: [28, 18, 32], radius: 3.5, h: 8, inset: 0.8, group: "spindle" },
    { kind: "cyl", at: [28, 18, 26], radius: 0.4, top: 1.6, h: 6, inset: 0.3, group: "spindle" },
    { kind: "line", points: [[6, 26, 56], [-4, 40, 56], [-4, 40, 40]], strong: true },
    { kind: "box", at: [-6, 38, 26], size: [4, 16, 14], r: 1.5, group: "screen" },
    { kind: "panel", face: "x", at: -2, rect: [40, 32, 52, 38], r: 0.8, plate: true, group: "screen" },
    { kind: "dots", points: [[-2, 42, 29], [-2, 46, 29], [-2, 50, 29]], size: 1.1, group: "screen" },
  ],
  groups: { spindle: { move: [0, 0, -5] }, table: { move: [0, 9, 0] }, screen: { move: [3, 0, 0] } },
  mark: "spindle",
};

export default figure;
