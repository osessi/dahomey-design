import type { Figure, Part } from "../types";

/** A window standing on its edge, its tab on the top edge, its page drawn on the face (+x). */
function win(x: number, y: number, tabAt: number, id: string, lit: boolean): Part[] {
  const fx = x + 3;
  return [
    { kind: "box", at: [x, y + tabAt, 40], size: [3, 16, 5], r: 1.2, inset: 0.6, group: id, tone: lit ? "accent" : "base" },
    { kind: "box", at: [x, y, 0], size: [3, 70, 42], r: 2.5, group: id, tone: lit ? "accent" : "base" },
    { kind: "line", points: [[fx, y + 3, 35], [fx, y + 67, 35]], group: id },
    { kind: "panel", face: "x", at: fx, rect: [y + 40, 16, y + 64, 30], r: 1.5, group: id },
    { kind: "line", points: [[fx, y + 32, 28], [fx, y + 8, 28]], group: id, strong: true },
    { kind: "line", points: [[fx, y + 32, 23], [fx, y + 14, 23]], group: id },
    { kind: "line", points: [[fx, y + 64, 10], [fx, y + 8, 10]], group: id },
  ];
}

const figure: Figure = {
  slug: "code-browser-tabs",
  title: "Onglets de navigateur",
  description: "Trois fenêtres de navigateur en enfilade, chacune avec son onglet : la page sous le pointeur monte par son onglet.",
  category: "code",
  tags: ["onglets", "navigateur", "pages", "web", "multitâche", "fenêtres"],
  pro: false,
  parts: [...win(0, 0, 48, "w0", false), ...win(12, -8, 30, "w1", false), ...win(24, -16, 12, "w2", true)],
  groups: { w0: { move: [0, 0, 10] }, w1: { move: [0, 0, 10] }, w2: { move: [0, 0, 10] } },
  mark: "w2",
};

export default figure;
