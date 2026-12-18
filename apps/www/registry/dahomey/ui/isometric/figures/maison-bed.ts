import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 0], size: [3, 3, 6], r: 0.8, inset: 0.3 });

const figure: Figure = {
  slug: "maison-bed",
  title: "Lit double",
  description: "Un lit double, ses oreillers et sa couette : l'oreiller se soulève, la couette glisse vers le pied du lit.",
  category: "maison",
  tags: ["lit", "chambre", "sommeil", "oreiller", "couette", "meuble", "repos"],
  pro: false,
  parts: [
    { kind: "box", at: [-5, -3, 0], size: [5, 62, 34], r: 2.5 },
    leg(1, 1),
    leg(1, 52),
    leg(76, 1),
    { kind: "box", at: [0, 0, 6], size: [80, 56, 8], r: 2 },
    { kind: "box", at: [1, 1, 14], size: [78, 54, 7], r: 3 },
    { kind: "box", at: [4, 4, 21], size: [15, 22, 5], r: 2.5, group: "p0" },
    { kind: "box", at: [4, 30, 21], size: [15, 22, 5], r: 2.5, group: "p1" },
    { kind: "box", at: [26, -1, 20], size: [55, 58, 3.5], r: 2, group: "duvet", tone: "accent" },
    { kind: "line", points: [[34, -1, 23.5], [34, 57, 23.5]], group: "duvet" },
    leg(76, 52),
  ],
  groups: { p0: { move: [0, 0, 7] }, p1: { move: [0, 0, 7] }, duvet: { move: [12, 0, 0] } },
  mark: "duvet",
};

export default figure;
