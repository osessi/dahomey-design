import type { Figure, Part } from "../types";

// A blackboard on its easel: the board faces the class (+x), chalk and duster on the tray.
const figure: Figure = {
  slug: "education-blackboard",
  title: "Tableau noir",
  description: "Un tableau noir sur chevalet, son auget, la craie et la brosse : la craie se lève, la brosse efface.",
  category: "education",
  tags: ["tableau noir", "craie", "classe", "école", "enseignant", "éducation", "leçon"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -44, -2], size: [44, 88, 2], r: 3 },
    { kind: "line", points: [[-16, -34, 0], [-4, -34, 70]], strong: true },
    { kind: "line", points: [[-16, 34, 0], [-4, 34, 70]], strong: true },
    { kind: "line", points: [[8, -34, 0], [-2, -34, 70]], strong: true },
    { kind: "box", at: [-4, -38, 26], size: [4, 76, 48], r: 1.5 },
    { kind: "panel", face: "x", at: 0, rect: [-35, 29, 35, 71], r: 1, plate: true, tone: "accent" },
    { kind: "line", points: [[0.2, -28, 60], [0.2, -6, 60]], tone: "accent" },
    { kind: "line", points: [[0.2, -28, 52], [0.2, 10, 52]], tone: "accent" },
    { kind: "line", points: [[0.2, -28, 44], [0.2, 2, 44]], tone: "accent" },
    { kind: "box", at: [0, -36, 24], size: [6, 72, 2], r: 0.6, inset: 0.3 },
    { kind: "box", at: [1.5, -20, 26], size: [3, 10, 4], r: 1, group: "duster" },
    { kind: "cyl", axis: "y", at: [3, 14, 27], radius: 1, h: 7, inset: 0.2, group: "chalk" },
    { kind: "line", points: [[8, 34, 0], [-2, 34, 70]], strong: true },
  ],
  groups: { chalk: { move: [0, 0, 6] }, duster: { move: [0, 10, 3] } },
  mark: "chalk",
};

export default figure;
