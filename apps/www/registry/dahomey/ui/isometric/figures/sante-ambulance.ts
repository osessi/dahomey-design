import type { Figure, Part } from "../types";

const wheel = (x: number): Part[] => [
  { kind: "cyl", axis: "y", at: [x, 18, 6], radius: 6, h: 3, inset: 1 },
  { kind: "cyl", axis: "y", at: [x, 21, 6], radius: 2.4, h: 0.6, inset: 0.3 },
];

const figure: Figure = {
  slug: "sante-ambulance",
  title: "Ambulance",
  description: "Une ambulance et sa rampe de gyrophares : les gyrophares s'allument, les portes arrière s'ouvrent.",
  category: "sante",
  tags: ["ambulance", "urgence", "samu", "secours", "santé", "véhicule", "hôpital"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -10, -2], size: [104, 42, 2], r: 3 },
    ...[2, 20, 38, 56].map((x): Part => ({ kind: "line", points: [[x, 28, 0], [x + 9, 28, 0]] })),
    { kind: "box", at: [-6, -1, 4], size: [3, 20, 30], r: 0.8, group: "doors" },
    { kind: "box", at: [0, 0, 4], size: [52, 20, 32], r: 2 },
    { kind: "panel", face: "y", at: 20, rect: [20, 14, 26, 30], r: 0.6, plate: true, tone: "accent" },
    { kind: "panel", face: "y", at: 20.1, rect: [15, 19, 31, 25], r: 0.6, plate: true, tone: "accent" },
    { kind: "panel", face: "y", at: 20, rect: [4, 6, 12, 30], r: 0.6 },
    { kind: "box", at: [52, 0, 4], size: [22, 20, 20], r: 3 },
    { kind: "extrude", axis: "y", from: 0.5, to: 19.5, profile: [[52, 24], [64, 24], [52, 33]], r: 1 },
    { kind: "panel", face: "y", at: 20, rect: [55, 14, 64, 22], r: 1, plate: true },
    { kind: "panel", face: "x", at: 74, rect: [3, 14, 17, 21], r: 1, plate: true },
    { kind: "box", at: [74, 2, 6], size: [2, 16, 4], r: 1, inset: 0.3 },
    ...wheel(12),
    ...wheel(60),
    { kind: "box", at: [30, 4, 36], size: [14, 12, 3], r: 1.2, group: "lights" },
    { kind: "dots", points: [[33, 16, 37.5], [37, 16, 37.5], [41, 16, 37.5]], level: "on", size: 1.3, group: "lights" },
  ],
  groups: { lights: { move: [0, 0, 4] }, doors: { move: [-8, 0, 0] } },
  mark: "lights",
};

export default figure;
