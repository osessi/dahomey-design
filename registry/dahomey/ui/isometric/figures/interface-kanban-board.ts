import type { Figure, Part } from "../types";

// A kanban board: three columns of cards; one card is being carried to the next column.
const card = (col: number, row: number, g?: string, accent = false): Part[] => {
  const x = 6 + col * 44;
  const y = 16 + row * 22;
  return [
    { kind: "box", at: [x + 3, y, 4], size: [32, 18, 2.4], r: 3, inset: 0.5, group: g, tone: accent ? "accent" : "base" },
    { kind: "line", points: [[x + 8, y + 6, 6.5], [x + 28, y + 6, 6.5]], group: g },
    { kind: "line", points: [[x + 8, y + 11, 6.5], [x + 20, y + 11, 6.5]], group: g },
  ];
};

const figure: Figure = {
  slug: "interface-kanban-board",
  title: "Tableau kanban",
  description: "Un tableau kanban à trois colonnes : la carte en cours glisse vers la colonne suivante, la colonne terminée se soulève.",
  category: "interface",
  tags: ["kanban", "tâches", "projet", "colonnes", "cartes", "suivi"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [140, 100, 3], r: 6 },
    ...[0, 1, 2].map((c): Part => ({ kind: "panel", face: "z", at: 3, rect: [6 + c * 44, 6, 44 + c * 44, 94], r: 4 })),
    ...[0, 1, 2].map((c): Part => ({ kind: "line", points: [[12 + c * 44, 11, 3.1], [30 + c * 44, 11, 3.1]], strong: true })),
    ...card(0, 0),
    ...card(0, 1),
    ...card(0, 2),
    ...card(1, 0),
    ...card(1, 1, "move", true),
    ...card(2, 0, "done"),
    ...card(2, 1, "done"),
  ],
  groups: { move: { move: [30, 0, 10] }, done: { move: [0, 0, 6] } },
  mark: "move",
};

export default figure;
