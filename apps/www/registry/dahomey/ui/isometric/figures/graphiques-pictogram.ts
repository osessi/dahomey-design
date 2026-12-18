import type { Figure, Part } from "../types";

/** A pictogram person: a rounded body and a head. */
const person = (x: number, y: number, g: string | undefined, tone: "base" | "accent"): Part[] => [
  { kind: "cyl", at: [x, y, 0], radius: 4, top: 3.2, h: 10, group: g, tone },
  { kind: "sphere", at: [x, y, 14], radius: 3.4, group: g, tone },
];

// Two rows of five; three of ten stand out.
const people = [0, 1].flatMap((j) => [0, 1, 2, 3, 4].map((i) => ({ x: i * 12, y: j * 14, k: j * 5 + i })));
const lit = [5, 6, 7];

const figure: Figure = {
  slug: "graphiques-pictogram",
  title: "Pictogramme de personnes",
  description: "Dix silhouettes pour une proportion, trois en couleur : la personne sous le pointeur se lève.",
  category: "graphiques",
  tags: ["pictogramme", "population", "proportion", "personnes", "sondage", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-8, -8, -3], size: [64, 30, 3], r: 3 },
    ...people.sort((a, b) => a.x + a.y - (b.x + b.y)).flatMap(({ x, y, k }) => person(x, y, k >= 5 ? `p${k}` : undefined, lit.includes(k) ? "accent" : "base")),
  ],
  groups: Object.fromEntries([5, 6, 7, 8, 9].map((k) => [`p${k}`, { move: [0, 0, 8] }])),
  mark: "p6",
};

export default figure;
