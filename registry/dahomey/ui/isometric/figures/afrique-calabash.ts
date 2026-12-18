import type { Figure, Part } from "../types";

/** A half calabash, a wide bowl. */
const bowl = (x: number, y: number, R: number, g: string): Part => ({ kind: "cyl", at: [x, y, 0], radius: R * 0.45, top: R, h: R * 0.55, inset: 1, rings: [[R * 0.25, R * 0.82]], group: g });

const figure: Figure = {
  slug: "afrique-calabash",
  title: "Calebasses",
  description: "Une gourde-calebasse fermée et deux demi-calebasses en bols : le couvercle se lève, le bol sous le pointeur se soulève.",
  category: "afrique",
  tags: ["calebasse", "gourde", "bol", "artisanat", "cuisine", "lait", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -24, -1.5], size: [76, 66, 1.5], r: 3 },
    { kind: "cyl", at: [-6, -4, 0], radius: 10, top: 9, h: 24, rings: [[4, 15], [10, 17], [16, 15]], inset: 1 },
    { kind: "cyl", at: [-6, -4, 24], radius: 9, top: 3, h: 6, inset: 0.6, rings: [[3, 7]], group: "lid", tone: "accent" },
    { kind: "line", points: [[-6, -4, 30], [-6, -4, 33]], strong: true, group: "lid" },
    { kind: "line", points: Array.from({ length: 9 }, (_, k): [number, number, number] => [-6 + 17 * Math.cos(0.2 + k * 0.17), -4 + 17 * Math.sin(0.2 + k * 0.17), 10 + (k % 2) * 3]) },
    bowl(28, -6, 13, "b0"),
    bowl(14, 26, 11, "b1"),
  ],
  groups: { lid: { move: [0, 0, 8] }, b0: { move: [0, 0, 6] }, b1: { move: [0, 0, 6] } },
  mark: "lid",
};

export default figure;
