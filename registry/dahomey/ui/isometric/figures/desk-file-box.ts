import type { Figure, Part } from "../types";

// Five upright file cards in an open tray; the new card hovers above.
const card = (y: number, tab: number, g?: string, accent = false): Part[] => [
  { kind: "box", at: [6, y, 3], size: [78, 1.6, 48], r: 1.5, inset: 0.5, group: g, tone: accent ? "accent" : "base" },
  { kind: "box", at: [6 + tab, y, 51], size: [20, 1.6, 7], r: 1.2, inset: 0.4, group: g, tone: accent ? "accent" : "base" },
  { kind: "dots", points: [0, 1, 2].map((k) => [10 + tab + k * 4, y + 1.6, 54.5]), size: 0.9, group: g },
  ...[0, 1, 2].map((k): Part => ({ kind: "line", points: [[12, y + 1.7, 43 - k * 6], [k === 2 ? 50 : 72, y + 1.7, 43 - k * 6]], group: g })),
];

const figure: Figure = {
  slug: "desk-file-box",
  title: "Bac à fiches",
  description: "Un bac de fiches à onglets et une fiche neuve au-dessus : la fiche neuve descend, celle du bac se soulève.",
  category: "bureau",
  tags: ["bac", "fiches", "onglets", "dossiers", "rangement", "mise à jour"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [90, 100, 3], r: 4 },
    { kind: "box", at: [0, 0, 3], size: [90, 3, 20], r: 1.5 },
    { kind: "box", at: [0, 0, 3], size: [3, 100, 20], r: 1.5 },
    ...card(12, 4),
    ...card(28, 32, "pull"),
    ...card(44, 58),
    ...card(60, 4),
    ...card(76, 32),
    { kind: "box", at: [87, 0, 3], size: [3, 100, 20], r: 1.5 },
    { kind: "box", at: [0, 97, 3], size: [90, 3, 20], r: 1.5 },
    ...card(40, 58, "new", true).map((p): Part => (p.kind === "box" ? { ...p, at: [p.at[0], p.at[1], p.at[2] + 60] } : p.kind === "dots" ? { ...p, points: p.points.map(([x, y, z]) => [x, y, z + 60]) } : p.kind === "line" ? { ...p, points: p.points.map(([x, y, z]) => [x, y, z + 60]) } : p)),
  ],
  groups: { new: { move: [0, 0, -14] }, pull: { move: [0, 0, 20] } },
  mark: "new",
};

export default figure;
