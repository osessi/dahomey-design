import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.4, top: 1, h: 8, inset: 0.3 });

const figure: Figure = {
  slug: "armchair",
  title: "Fauteuil",
  description: "Un fauteuil et son coussin : au passage du pointeur, le coussin se soulève.",
  category: "maison",
  tags: ["fauteuil", "salon", "meuble", "confort", "canapé", "intérieur", "décoration"],
  pro: false,
  parts: [
    leg(3, -3),
    leg(33, -3),
    leg(3, 43),
    { kind: "box", at: [0, -6, 8], size: [36, 7, 20], r: 3 },
    { kind: "box", at: [0, 0, 8], size: [9, 40, 34], r: 3 },
    { kind: "box", at: [0, 0, 8], size: [36, 40, 9], r: 2.5 },
    { kind: "box", at: [10, 2, 17], size: [25, 36, 6], r: 3, group: "cushion", tone: "accent" },
    { kind: "box", at: [9, 6, 23], size: [6, 16, 14], r: 3, group: "pillow" },
    leg(33, 43),
    { kind: "box", at: [0, 39, 8], size: [36, 7, 20], r: 3 },
  ],
  groups: { cushion: { move: [0, 0, 6] }, pillow: { move: [3, 0, 8] } },
  mark: "cushion",
};

export default figure;
