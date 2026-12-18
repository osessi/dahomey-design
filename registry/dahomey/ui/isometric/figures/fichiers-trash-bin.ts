import type { Figure } from "../types";

const figure: Figure = {
  slug: "fichiers-trash-bin",
  title: "Corbeille",
  description: "Une poubelle à pédale, la corbeille des fichiers : le couvercle se lève, la boule de papier rebondit.",
  category: "fichiers",
  tags: ["corbeille", "poubelle", "supprimer", "suppression", "nettoyage", "papier"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 16, top: 17, h: 36 },
    { kind: "sphere", at: [-2, 2, 34], radius: 6, group: "paper" },
    { kind: "box", at: [14, -4, 1], size: [8, 8, 2], r: 1, group: "pedal" },
    { kind: "cyl", at: [0, 0, 36], radius: 18, h: 3, group: "lid", tone: "accent" },
    { kind: "cyl", at: [0, 0, 39], radius: 4, h: 1.6, inset: 0.4, group: "lid" },
    { kind: "sphere", at: [22, 20, 5], radius: 5, group: "ball" },
  ],
  groups: { lid: { move: [0, 0, 14] }, paper: { move: [0, 0, 12] }, pedal: { move: [0, 0, -1] }, ball: { move: [0, 0, 10] } },
  mark: "lid",
};

export default figure;
