import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-robot-vacuum",
  title: "Aspirateur robot",
  description: "Un aspirateur robot sur un tapis, près de sa base : il part en balade, la base s'allume.",
  category: "maison",
  tags: ["aspirateur", "robot", "ménage", "domotique", "maison connectée", "tapis", "nettoyage"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -2, 0], size: [8, 30, 18], r: 3, group: "dock" },
    { kind: "dots", points: [[2, 13, 14]], level: "on", size: 1.5, group: "dock" },
    { kind: "box", at: [6, -8, 0], size: [64, 44, 0.8], r: 2 },
    { kind: "panel", face: "z", at: 0.8, rect: [10, -4, 66, 32], r: 1.5 },
    { kind: "cyl", at: [26, 13, 0.8], radius: 16, h: 6, inset: 1, group: "robot", tone: "accent" },
    { kind: "cyl", at: [26, 13, 6.8], radius: 5, h: 1.2, inset: 0.4, group: "robot" },
    { kind: "line", points: [[38, 2, 0.9], [44, -2, 0.9]], group: "robot" },
    { kind: "line", points: [[38, 24, 0.9], [44, 28, 0.9]], group: "robot" },
  ],
  groups: { robot: { move: [18, 0, 0] }, dock: { move: [0, 0, 3] } },
  mark: "robot",
};

export default figure;
