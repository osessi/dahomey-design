import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "sante-first-aid-kit",
  title: "Trousse de secours",
  description: "Une trousse de premiers secours ouverte, bandes et pansements rangés : le couvercle se lève, la bande roule.",
  category: "sante",
  tags: ["trousse de secours", "premiers secours", "pansement", "bande", "urgence", "santé", "soins"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -24, -2], size: [76, 60, 2], r: 4 },
    { kind: "box", at: [-24, -18, 0], size: [44, 32, 16], r: 3 },
    { kind: "panel", face: "z", at: 16, rect: [-21, -15, 17, 11], r: 2, plate: true },
    { kind: "box", at: [-18, -12, 12], size: [12, 20, 6], r: 1.5 },
    { kind: "cyl", axis: "y", at: [2, -12, 16], radius: 4, h: 10, inset: 0.6, group: "roll" },
    { kind: "cyl", axis: "y", at: [12, -12, 16], radius: 3.4, h: 8, inset: 0.5 },
    { kind: "panel", face: "x", at: 20, rect: [-2, 4, 2, 12], r: 0.5, plate: true },
    { kind: "box", at: [-6, 14, 3], size: [12, 3, 4], r: 1.5, inset: 0.3 },
    { kind: "box", at: [-24, -24, 16], size: [44, 6, 30], r: 3, group: "lid", tone: "accent" },
    { kind: "panel", face: "y", at: -18, rect: [-6, 25, 2, 41], r: 0.6, plate: true, group: "lid" },
    { kind: "panel", face: "y", at: -18, rect: [-10, 29, 6, 37], r: 0.6, plate: true, group: "lid" },
    { kind: "box", at: [24, 6, 0], size: [14, 10, 3], r: 1, group: "plaster" },
    { kind: "box", at: [28, 6, 3], size: [6, 10, 0.6], r: 0.4, inset: 0.2, group: "plaster" },
  ],
  groups: { lid: { move: [-4, 0, 6] }, roll: { move: [0, 0, 6] }, plaster: { move: [0, 0, 5] } },
  mark: "lid",
};

export default figure;
