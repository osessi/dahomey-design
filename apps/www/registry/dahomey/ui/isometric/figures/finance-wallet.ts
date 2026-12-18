import type { Figure } from "../types";

// A bifold wallet lying flat, notes and a card sticking out of its back edge, a snap strap in front.
const figure: Figure = {
  slug: "finance-wallet",
  title: "Portefeuille",
  description: "Un portefeuille posé à plat, billets et carte qui dépassent : les billets se soulèvent, la carte glisse dehors.",
  category: "finance",
  tags: ["portefeuille", "billets", "carte", "argent", "poche", "dépenses"],
  pro: false,
  parts: [
    { kind: "box", at: [8, -20, 3], size: [64, 36, 1], r: 1, inset: 0.3, group: "notes" },
    { kind: "box", at: [10, -26, 4], size: [60, 38, 1], r: 1, inset: 0.3, group: "notes", tone: "accent" },
    { kind: "cyl", at: [40, -16, 5], radius: 6, h: 0.3, inset: 0.6, group: "notes" },
    { kind: "box", at: [54, -8, 7], size: [20, 30, 1.2], r: 2, inset: 0.4, group: "card" },
    { kind: "box", at: [0, 0, 0], size: [84, 56, 10], r: 6 },
    { kind: "line", points: [[3, 3, 10.1], [81, 3, 10.1]] },
    { kind: "panel", face: "y", at: 56, rect: [4, 5, 80, 7], r: 1 },
    { kind: "box", at: [58, 36, 10], size: [16, 22, 1.6], r: 4, inset: 0.5 },
    { kind: "cyl", at: [66, 48, 11.6], radius: 2.4, h: 0.8, inset: 0.4 },
  ],
  groups: { notes: { move: [0, -6, 10] }, card: { move: [8, -12, 4] } },
  mark: "notes",
};

export default figure;
