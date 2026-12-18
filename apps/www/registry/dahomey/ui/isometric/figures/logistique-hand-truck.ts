import type { Figure, Part } from "../types";

const wheel = (y: number): Part => ({ kind: "cyl", axis: "y", at: [-3, y, 6], radius: 6, h: 2.5, inset: 0.8 });

const figure: Figure = {
  slug: "logistique-hand-truck",
  title: "Diable de manutention",
  description: "Un diable chargé de trois cartons : le carton du haut se soulève, celui du milieu glisse vers l'avant.",
  category: "logistique",
  tags: ["diable", "manutention", "cartons", "déménagement", "livraison", "chariot"],
  pro: false,
  parts: [
    wheel(-2.5),
    { kind: "box", at: [-2, 1, 1], size: [2, 2.5, 52], r: 0.8, inset: 0.4 },
    { kind: "box", at: [-2, 16.5, 1], size: [2, 2.5, 52], r: 0.8, inset: 0.4 },
    ...[18, 34].map((z): Part => ({ kind: "line", points: [[-1, 2, z], [-1, 18, z]] })),
    { kind: "line", points: [[-1, 2, 53], [-4, 2, 58], [-4, 18, 58], [-1, 18, 53]], strong: true },
    { kind: "box", at: [0, 0, 0], size: [10, 20, 1.6], r: 0.6, inset: 0.4 },
    { kind: "box", at: [0, 1, 1.6], size: [18, 18, 14], r: 1 },
    { kind: "line", points: [[9, 1, 15.6], [9, 19, 15.6]] },
    { kind: "box", at: [0, 2, 15.6], size: [15, 16, 12], r: 1, group: "b", tone: "accent" },
    { kind: "box", at: [0, 3, 27.6], size: [12, 14, 9], r: 1, group: "c" },
    { kind: "line", points: [[6, 3, 36.6], [6, 17, 36.6]], group: "c" },
    wheel(20),
  ],
  groups: { b: { move: [9, 0, 0] }, c: { move: [0, 0, 9] } },
  mark: "b",
};

export default figure;
