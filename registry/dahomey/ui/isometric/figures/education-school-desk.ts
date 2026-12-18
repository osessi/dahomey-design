import type { Figure, Part } from "../types";

// A school table-bench: the slanted desk and its bench on one frame, two slates and a book on top.
const leg = (x: number, y: number, h: number): Part => ({ kind: "box", at: [x, y, 0], size: [3, 3, h], r: 0.8, inset: 0.3 });

const figure: Figure = {
  slug: "education-school-desk",
  title: "Table-banc d'école",
  description: "Une table-banc de classe, ardoises et cahier posés dessus : l'ardoise sous le pointeur se lève, le cahier s'ouvre.",
  category: "education",
  tags: ["école", "table-banc", "classe", "ardoise", "élève", "éducation", "pupitre"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -8, -2], size: [52, 84, 2], r: 3 },
    leg(0, 0, 28),
    leg(26, 0, 14),
    leg(0, 65, 28),
    { kind: "box", at: [-2, -2, 28], size: [20, 72, 3], r: 1 },
    { kind: "box", at: [0, 2, 31], size: [16, 22, 1.2], r: 1, inset: 0.3, group: "s0" },
    { kind: "panel", face: "z", at: 32.3, rect: [2, 4, 14, 22], r: 0.8, plate: true, group: "s0" },
    { kind: "box", at: [0, 40, 31], size: [16, 22, 1.2], r: 1, inset: 0.3, group: "s1", tone: "accent" },
    { kind: "panel", face: "z", at: 32.3, rect: [2, 42, 14, 60], r: 0.8, plate: true, group: "s1" },
    { kind: "box", at: [1, 26, 31], size: [12, 10, 2.4], r: 0.8, inset: 0.3, group: "book" },
    { kind: "box", at: [20, -2, 14], size: [12, 72, 3], r: 1 },
    { kind: "box", at: [-1, 0, 8], size: [30, 3, 2], r: 0.6, inset: 0.2 },
    { kind: "box", at: [-1, 65, 8], size: [30, 3, 2], r: 0.6, inset: 0.2 },
    leg(26, 65, 14),
  ],
  groups: { s1: { move: [0, 0, 6] }, s0: { move: [0, 0, 6] }, book: { move: [0, 0, 5] } },
  mark: "s1",
};

export default figure;
