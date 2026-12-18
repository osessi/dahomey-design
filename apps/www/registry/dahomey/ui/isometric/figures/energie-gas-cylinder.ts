import type { Figure } from "../types";

// A domestic gas cylinder with its valve guard, the hose and a single-burner stove top with a kettle.
const figure: Figure = {
  slug: "energie-gas-cylinder",
  title: "Bouteille de gaz",
  description: "Une bouteille de gaz domestique, son détendeur et le réchaud qu'elle alimente : la bouilloire se soulève, la flamme bleuit.",
  category: "energie",
  tags: ["gaz", "butane", "bouteille", "réchaud", "cuisine", "énergie", "foyer amélioré"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -30, -2], size: [56, 62, 2], r: 4 },
    { kind: "cyl", at: [18, -14, 0], radius: 3, h: 6, inset: 0.4 },
    { kind: "cyl", at: [18, -14, 6], radius: 9, h: 1.4, inset: 0.4 },
    { kind: "cyl", at: [18, -14, 7.4], radius: 3, top: 1, h: 3, inset: 0.3, group: "flame" },
    { kind: "cyl", at: [18, -14, 10.4], radius: 7, top: 5, h: 10, inset: 0.6, group: "kettle" },
    { kind: "cyl", at: [18, -14, 20.4], radius: 2, h: 2, inset: 0.3, group: "kettle" },
    { kind: "line", points: [[23, -14, 16], [28, -12, 22]], strong: true, group: "kettle" },
    { kind: "cyl", at: [-12, 10, 0], radius: 11, h: 3, inset: 0.6 },
    { kind: "cyl", at: [-12, 10, 3], radius: 12, top: 9, h: 30, rings: [[24, 12]], inset: 1.2, tone: "accent" },
    { kind: "cyl", at: [-12, 10, 33], radius: 6, h: 6, inset: 0.6 },
    { kind: "cyl", at: [-12, 10, 39], radius: 2, h: 3, inset: 0.3, group: "valve" },
    { kind: "line", points: [[-10, 10, 41], [0, 2, 30], [10, -6, 6], [14, -10, 6]], strong: true },
  ],
  groups: { kettle: { move: [0, 0, 6] }, flame: { move: [0, 0, 2] }, valve: { move: [0, 0, 3] } },
  mark: "kettle",
};

export default figure;
