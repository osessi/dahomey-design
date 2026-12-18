import type { Figure, Part } from "../types";

const track = (y: number): Part[] => [
  { kind: "box", at: [0, y, 0], size: [38, 9, 9], r: 4.5 },
  ...[7, 19, 31].map((x): Part => ({ kind: "cyl", axis: "y", at: [x, y + 9, 4.5], radius: 2.5, h: 0.4, inset: 0.4 })),
];

const figure: Figure = {
  slug: "industrie-excavator",
  title: "Pelleteuse",
  description: "Une pelle mécanique sur chenilles : le bras se lève avec son godet, les gravats du tas roulent au passage.",
  category: "industrie",
  tags: ["pelleteuse", "engin", "chantier", "terrassement", "btp", "chenilles", "godet"],
  pro: false,
  parts: [
    ...track(0),
    { kind: "box", at: [6, 6, 6], size: [26, 18, 5], r: 2 },
    { kind: "cyl", at: [19, 15, 11], radius: 10, h: 2, inset: 0.8 },
    { kind: "box", at: [-2, 4, 13], size: [12, 22, 10], r: 2 },
    { kind: "box", at: [6, 4, 13], size: [20, 14, 14], r: 2 },
    { kind: "extrude", axis: "y", from: 8, to: 13, profile: [[22, 18], [28, 16], [50, 42], [44, 45]], r: 2, group: "arm" },
    { kind: "extrude", axis: "y", from: 8.5, to: 12.5, profile: [[45, 44], [50, 41], [64, 16], [60, 13]], r: 1.5, group: "arm" },
    { kind: "extrude", axis: "y", from: 6.5, to: 14.5, profile: [[58, 17], [68, 15], [70, 6], [63, 3], [58, 8]], r: 1.5, group: "arm", tone: "accent" },
    { kind: "box", at: [10, 18, 13], size: [14, 10, 20], r: 2 },
    { kind: "panel", face: "x", at: 24, rect: [19, 21, 27, 31], r: 1, plate: true },
    { kind: "panel", face: "y", at: 28, rect: [12, 21, 22, 31], r: 1, plate: true },
    ...track(23),
    { kind: "taper", at: [52, 26, 0], size: [26, 20, 8], top: [12, 8], r: 3 },
    { kind: "sphere", at: [62, 34, 10], radius: 2.6, group: "rocks" },
    { kind: "sphere", at: [68, 38, 9.5], radius: 2, group: "rocks" },
    { kind: "sphere", at: [58, 40, 9], radius: 1.8, group: "rocks" },
  ],
  groups: { arm: { move: [2, 0, 10] }, rocks: { move: [0, 4, 4] } },
  mark: "arm",
};

export default figure;
