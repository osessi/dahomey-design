import type { Figure } from "../types";

const figure: Figure = {
  slug: "house",
  title: "Maison",
  description: "Une maison à pignon et son arbre : le toit se soulève, l'arbre frémit.",
  category: "maison",
  tags: ["maison", "habitation", "immobilier", "logement", "toit", "foyer", "location"],
  pro: false,
  parts: [
    { kind: "box", at: [-8, -8, -2], size: [76, 70, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [40, 50, 26], r: 1 },
    { kind: "panel", face: "x", at: 40, rect: [30, 0, 40, 16], r: 1, plate: true, strong: true },
    { kind: "panel", face: "x", at: 40, rect: [8, 10, 20, 18], r: 1 },
    { kind: "panel", face: "y", at: 50, rect: [7, 10, 17, 18], r: 1 },
    { kind: "panel", face: "y", at: 50, rect: [24, 10, 34, 18], r: 1 },
    { kind: "box", at: [10, 10, 28], size: [6, 6, 16], r: 1, group: "roof" },
    { kind: "extrude", axis: "y", from: -3, to: 53, profile: [[-4, 25], [44, 25], [20, 42]], r: 1, ridges: [2], group: "roof", tone: "accent" },
    { kind: "cyl", at: [56, 8, 0], radius: 2, h: 14, inset: 0.4, group: "tree" },
    { kind: "sphere", at: [56, 8, 22], radius: 9, group: "tree" },
  ],
  groups: { roof: { move: [0, 0, 10] }, tree: { move: [0, 0, 4] } },
  mark: "roof",
};

export default figure;
