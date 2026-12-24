import type { Figure } from "../types";

// A hotel reception counter: the desk bell, a room key on its tag and a card stand.
const figure: Figure = {
  slug: "reception-bell",
  title: "Sonnette de réception",
  description: "Un comptoir d'accueil, sa sonnette et une clé de chambre : le bouton de la sonnette s'enfonce, la clé se soulève.",
  category: "commerce",
  tags: ["hôtel", "réception", "accueil", "sonnette", "clé", "chambre", "hébergement"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [44, 72, 20], r: 2 },
    { kind: "panel", face: "x", at: 44, rect: [5, 4, 67, 16], r: 1.5 },
    { kind: "box", at: [-2, -2, 20], size: [48, 76, 3], r: 1.5 },
    { kind: "box", at: [4, 4, 23], size: [10, 16, 2], r: 1, inset: 0.3 },
    { kind: "extrude", axis: "y", from: 6, to: 18, profile: [[6, 25], [8, 25], [10, 36], [8, 36]], r: 0.6 },
    { kind: "cyl", at: [24, 46, 23], radius: 15, h: 2.5, inset: 0.6 },
    { kind: "cyl", at: [24, 46, 25.5], radius: 13, top: 1.6, h: 14, rings: [[4, 12.4], [8, 10], [11.5, 6]], inset: 0.8, tone: "accent" },
    { kind: "cyl", at: [24, 46, 39.5], radius: 0.9, h: 4, inset: 0.1, group: "bell" },
    { kind: "cyl", at: [24, 46, 43.5], radius: 3, h: 1.8, inset: 0.3, group: "bell" },
    { kind: "slab", points: [[22, 14], [34, 9], [38, 17], [26, 22]], z: 23, h: 2, r: 1.5, group: "key", tone: "accent" },
    { kind: "cyl", at: [38, 14, 23], radius: 3, h: 1, inset: 0.2, group: "key" },
    { kind: "line", points: [[40.5, 13, 24], [44, 11.5, 24]], strong: true, group: "key" },
    { kind: "line", points: [[42, 12.3, 24], [43, 14.5, 24]], strong: true, group: "key" },
  ],
  groups: { bell: { move: [0, 0, -2.5] }, key: { move: [0, 0, 7] } },
  mark: "bell",
};

export default figure;
