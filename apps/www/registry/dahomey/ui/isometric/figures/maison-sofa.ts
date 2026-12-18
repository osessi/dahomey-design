import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.4, top: 1, h: 6, inset: 0.3 });

/** Seat cushion i and the back cushion behind it. */
const seat = (i: number, accent: boolean): Part[] => [
  { kind: "box", at: [8, 1 + i * 26, 15], size: [7, 25, 17], r: 3, group: `c${i}` },
  { kind: "box", at: [9, 1 + i * 26, 15], size: [25, 25, 7], r: 3, group: `c${i}`, tone: accent ? "accent" : "base" },
];

const figure: Figure = {
  slug: "maison-sofa",
  title: "Canapé",
  description: "Un canapé trois places et ses coussins : le coussin sous le pointeur se soulève.",
  category: "maison",
  tags: ["canapé", "sofa", "salon", "meuble", "coussin", "intérieur", "détente"],
  pro: false,
  parts: [
    leg(3, -4),
    leg(31, -4),
    leg(3, 84),
    { kind: "box", at: [0, 0, 6], size: [9, 80, 30], r: 3 },
    { kind: "box", at: [0, -8, 6], size: [35, 9, 21], r: 3 },
    { kind: "box", at: [0, 0, 6], size: [35, 80, 9], r: 2.5 },
    ...seat(0, false),
    ...seat(1, true),
    ...seat(2, false),
    leg(31, 84),
    { kind: "box", at: [0, 79, 6], size: [35, 9, 21], r: 3 },
  ],
  groups: { c0: { move: [0, 0, 6] }, c1: { move: [0, 0, 6] }, c2: { move: [0, 0, 6] } },
  mark: "c1",
};

export default figure;
