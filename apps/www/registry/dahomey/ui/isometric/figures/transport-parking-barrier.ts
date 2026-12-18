import type { Figure, Part } from "../types";

// A car park entrance: a ticket machine, a barrier arm across the lane, and the bays behind.
const figure: Figure = {
  slug: "transport-parking-barrier",
  title: "Barrière de parking",
  description: "L'entrée d'un parking, sa borne et sa barrière : la barrière se lève, le ticket sort de la borne.",
  category: "transport",
  tags: ["parking", "barrière", "ticket", "stationnement", "entrée", "borne"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -2], size: [96, 104, 2], r: 4 },
    ...[-22, -4, 14, 32].map((x): Part => ({ kind: "line", points: [[x, -24, 0.1], [x, 0, 0.1]] })),
    { kind: "line", points: [[-22, 0, 0.1], [50, 0, 0.1]] },
    { kind: "box", at: [-8, 18, 0], size: [10, 10, 26], r: 2 },
    { kind: "box", at: [-6, 28, 30], size: [5, 46, 3], r: 1.5, group: "arm", tone: "accent" },
    ...[34, 44, 54, 64].map((y): Part => ({ kind: "panel", face: "y", at: y + 5, rect: [-6, 30, -1, 33], r: 0.3, group: "arm" })),
    { kind: "box", at: [-7, 26, 26], size: [8, 6, 8], r: 2 },
    { kind: "box", at: [32, 30, 0], size: [12, 10, 30], r: 2 },
    { kind: "panel", face: "x", at: 44, rect: [32, 20, 38, 26], r: 1, plate: true },
    { kind: "panel", face: "x", at: 44, rect: [33, 12, 37, 13.4], r: 0.6, strong: true },
    { kind: "box", at: [44, 33, 9.5], size: [5, 4, 0.6], r: 0.4, inset: 0.2, group: "ticket" },
    { kind: "box", at: [30, 28, 30], size: [16, 14, 2], r: 1.5 },
  ],
  groups: { arm: { move: [0, 0, 14] }, ticket: { move: [5, 0, -2] } },
  mark: "arm",
};

export default figure;
