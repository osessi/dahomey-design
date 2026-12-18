import type { Figure, Part } from "../types";

// Seven columns on one plinth, each a stack of plates (thirty-two in all).
const COUNTS = [3, 5, 8, 4, 2, 7, 3];
const F = 20;
const PITCH = 27;
const T = 8;

const figure: Figure = {
  slug: "stacked-columns",
  title: "Colonnes de plaques",
  description: "Sept colonnes de plaques sur un socle, une plaque par indicateur : la colonne sous le pointeur avance hors du rang.",
  category: "graphiques",
  tags: ["colonnes", "indicateurs", "critères", "référentiel", "empilement", "mesure"],
  pro: false,
  parts: [
    { kind: "box", at: [-7, -7, -6], size: [6 * PITCH + F + 14, F + 14, 6], r: 7 },
    ...COUNTS.flatMap((n, i) =>
      Array.from({ length: n }, (_, k): Part => ({
        kind: "box",
        at: [i * PITCH, 0, k * (T + 1.6)],
        size: [F, F, T],
        r: 4,
        group: `c${i}`,
        tone: i === 2 && k === n - 1 ? "accent" : "base",
      })),
    ),
  ],
  groups: Object.fromEntries(COUNTS.map((_, i) => [`c${i}`, { move: [0, 10, 3] }])),
  mark: "c2",
  spread: 0.15,
};

export default figure;
