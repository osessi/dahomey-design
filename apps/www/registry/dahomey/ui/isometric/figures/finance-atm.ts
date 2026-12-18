import type { Figure } from "../types";

// A cash machine facing +x: screen, keypad ledge, card slot and the note dispenser.
const figure: Figure = {
  slug: "finance-atm",
  title: "Distributeur de billets",
  description: "Un distributeur automatique, écran, clavier et fentes : les billets sortent du distributeur, la carte s'enfonce.",
  category: "finance",
  tags: ["distributeur", "dab", "billets", "carte bancaire", "retrait", "banque"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -3], size: [56, 60, 3], r: 4 },
    { kind: "box", at: [0, 0, 0], size: [36, 44, 74], r: 3 },
    { kind: "box", at: [-2, -2, 74], size: [44, 48, 5], r: 2 },
    { kind: "panel", face: "x", at: 42, rect: [4, 75.5, 44, 77.5], r: 1 },
    { kind: "panel", face: "x", at: 36, rect: [6, 48, 38, 68], r: 2, plate: true },
    { kind: "line", points: [[36, 10, 63], [36, 26, 63]], strong: true },
    { kind: "line", points: [[36, 10, 58], [36, 32, 58]] },
    { kind: "line", points: [[36, 10, 53], [36, 22, 53]] },
    { kind: "box", at: [36, 8, 34], size: [9, 28, 3], r: 1.2 },
    { kind: "dots", points: [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c): [number, number, number] => [38 + r * 2.6, 12 + c * 5, 37])), size: 1 },
    { kind: "panel", face: "x", at: 36, rect: [24, 42, 36, 44.5], r: 1 },
    { kind: "box", at: [36, 27, 42.6], size: [7, 7, 0.8], r: 0.5, inset: 0.2, group: "card" },
    { kind: "panel", face: "x", at: 36, rect: [8, 22, 36, 26], r: 1.5, plate: true },
    { kind: "box", at: [36, 11, 23], size: [10, 22, 1.4], r: 0.8, inset: 0.3, group: "cash", tone: "accent" },
    { kind: "box", at: [36, 12, 24.4], size: [8, 20, 1], r: 0.8, inset: 0.3, group: "cash" },
  ],
  groups: { cash: { move: [12, 0, 0] }, card: { move: [-6, 0, 0] } },
  mark: "cash",
};

export default figure;
