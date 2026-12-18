import type { Figure, Part } from "../types";

const bubble = (x: number, y: number, R: number, g: string): Part => ({ kind: "sphere", at: [x, y, 22 + R * 0.6], radius: R, group: g });

const figure: Figure = {
  slug: "maison-bathtub",
  title: "Baignoire",
  description: "Une baignoire pleine de mousse et son canard : la mousse sous le pointeur monte, le canard flotte.",
  category: "maison",
  tags: ["baignoire", "bain", "salle de bain", "mousse", "canard", "détente", "eau"],
  pro: false,
  parts: [
    { kind: "box", at: [-5, -4, 0], size: [5, 80, 56], r: 1.5 },
    { kind: "line", points: [[0, 6, 32], [6, 6, 32], [6, 6, 29]], strong: true },
    { kind: "line", points: [[0, 64, 30], [0, 64, 50], [6, 64, 50]], strong: true },
    { kind: "cyl", at: [7, 64, 46], radius: 4, top: 2, h: 4, inset: 0.4 },
    { kind: "box", at: [0, 0, 0], size: [34, 72, 23], r: 7 },
    { kind: "panel", face: "z", at: 23, rect: [3, 3, 31, 69], r: 6, plate: true },
    bubble(10, 14, 5, "m0"),
    bubble(16, 8, 4, "m0"),
    bubble(12, 50, 5.5, "m1"),
    bubble(20, 58, 4, "m1"),
    { kind: "cyl", at: [20, 32, 22], radius: 5.5, top: 4.5, h: 4, inset: 0.6, group: "duck", tone: "accent" },
    { kind: "sphere", at: [18, 31, 30], radius: 3.4, group: "duck", tone: "accent" },
    { kind: "cyl", axis: "x", at: [20.5, 31, 29.5], radius: 1.2, top: 0.4, h: 3, group: "duck" },
  ],
  groups: { m0: { move: [0, 0, 6] }, m1: { move: [0, 0, 6] }, duck: { move: [4, 6, 3] } },
  mark: "duck",
};

export default figure;
