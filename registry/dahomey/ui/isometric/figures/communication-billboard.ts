import type { Figure, Part } from "../types";

// A roadside billboard facing +y on two legs, a walkway and two lamps; the poster is being changed.
const figure: Figure = {
  slug: "communication-billboard",
  title: "Panneau d'affichage",
  description: "Un panneau d'affichage au bord de la route : l'affiche se soulève pour changer, les projecteurs se penchent.",
  category: "communication",
  tags: ["affiche", "panneau", "publicité", "campagne", "affichage", "route"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -10, -3], size: [120, 40, 3], r: 4 },
    { kind: "box", at: [22, 4, 0], size: [5, 5, 34], r: 1 },
    { kind: "box", at: [73, 4, 0], size: [5, 5, 34], r: 1 },
    { kind: "box", at: [0, 0, 34], size: [100, 6, 54], r: 2 },
    { kind: "box", at: [4, 6, 38], size: [92, 1.2, 46], r: 1, inset: 0.4, group: "poster", tone: "accent" },
    { kind: "panel", face: "y", at: 7.2, rect: [10, 44, 44, 78], r: 2, group: "poster" },
    { kind: "line", points: [[52, 7.3, 72], [88, 7.3, 72]], strong: true, group: "poster" },
    { kind: "line", points: [[52, 7.3, 64], [80, 7.3, 64]], group: "poster" },
    { kind: "line", points: [[52, 7.3, 56], [72, 7.3, 56]], group: "poster" },
    { kind: "box", at: [0, 6, 32], size: [100, 10, 2], r: 1 },
    ...[24, 74].flatMap((x): Part[] => [
      { kind: "line", points: [[x, 16, 34], [x, 24, 40]], strong: true, group: "lamps" },
      { kind: "box", at: [x - 4, 22, 38], size: [8, 5, 4], r: 1.5, group: "lamps" },
    ]),
  ],
  groups: { poster: { move: [0, 0, 8] }, lamps: { move: [0, 4, 4] } },
  mark: "poster",
};

export default figure;
