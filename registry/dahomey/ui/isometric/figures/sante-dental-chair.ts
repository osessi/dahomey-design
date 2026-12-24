import type { Figure, Part } from "../types";

// A dental chair along x (head at low x, feet at high x), its light on a pole behind,
// the instrument tray on the near side (+y).
const tool = (y: number): Part => ({ kind: "line", points: [[64, y, 34.2], [76, y, 34.2]], strong: true, group: "tray" });

const figure: Figure = {
  slug: "sante-dental-chair",
  title: "Fauteuil dentaire",
  description: "Un fauteuil de dentiste, son scialytique et sa tablette : la lampe pivote vers le patient, la tablette d'instruments s'avance.",
  category: "sante",
  tags: ["dentiste", "fauteuil dentaire", "cabinet dentaire", "soins", "dents", "santé", "scialytique"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -10, -2], size: [100, 64, 2], r: 4 },
    { kind: "cyl", at: [-4, -4, 0], radius: 4, h: 2, inset: 0.4 },
    { kind: "cyl", at: [-4, -4, 2], radius: 1.6, h: 52, inset: 0.3 },
    { kind: "extrude", axis: "y", from: 7, to: 31, profile: [[22, 15], [30, 20], [12, 50], [5, 46]], r: 2.5, group: "back" },
    { kind: "box", at: [2, 12, 47], size: [9, 14, 6], r: 2.5, group: "back" },
    { kind: "cyl", at: [42, 19, 0], radius: 12, top: 10, h: 3, inset: 0.6 },
    { kind: "cyl", at: [42, 19, 3], radius: 5, h: 11, inset: 0.5 },
    { kind: "box", at: [24, 6, 14], size: [36, 26, 6], r: 3 },
    { kind: "extrude", axis: "y", from: 7, to: 31, profile: [[58, 14], [60, 20], [88, 12], [86, 7]], r: 2 },
    { kind: "box", at: [28, 31, 21], size: [24, 3, 3], r: 1.2, inset: 0.4 },
    { kind: "line", points: [[-4, -4, 54], [24, 10, 58]], strong: true, ends: [null, "lamp"] },
    { kind: "box", at: [20, 6, 54], size: [16, 12, 5], r: 2.5, group: "lamp", tone: "accent" },
    { kind: "panel", face: "z", at: 54, rect: [23, 9, 33, 15], r: 1.5, group: "lamp" },
    { kind: "cyl", at: [76, 50, 0], radius: 5, h: 2, inset: 0.4 },
    { kind: "cyl", at: [76, 50, 2], radius: 1.2, h: 30, inset: 0.3 },
    { kind: "box", at: [60, 40, 32], size: [22, 14, 2], r: 1.2, group: "tray" },
    tool(43),
    tool(46.5),
    tool(50),
  ],
  groups: { lamp: { move: [8, 6, -2] }, tray: { move: [-8, -4, 0] }, back: { move: [-3, 0, -3] } },
  mark: "lamp",
};

export default figure;
