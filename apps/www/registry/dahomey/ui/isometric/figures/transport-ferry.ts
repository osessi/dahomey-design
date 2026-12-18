import type { Figure, Part } from "../types";

// A car ferry along x: hull, car deck, bridge and funnel; its bow ramp lowers and a car rolls off.
const figure: Figure = {
  slug: "transport-ferry",
  title: "Bac et ferry",
  description: "Un ferry à quai, son pont-garage et sa passerelle : la rampe s'abaisse, la voiture débarque, la cheminée se dresse.",
  category: "transport",
  tags: ["ferry", "bac", "bateau", "traversée", "port", "fleuve"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -20, -3], size: [140, 72, 3], r: 4 },
    ...[[-6, 40], [30, 44], [70, 40], [96, -14]].map(([x, y]): Part => ({ kind: "line", points: [[x, y, 0.1], [x + 12, y, 0.1]] })),
    { kind: "extrude", axis: "x", from: 0, to: 96, profile: [[0, 2], [32, 2], [34, 14], [-2, 14]], r: 2 },
    { kind: "panel", face: "y", at: 33, rect: [4, 6, 92, 8], r: 1 },
    { kind: "box", at: [6, 2, 14], size: [40, 28, 14], r: 2 },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "panel", face: "y", at: 30, rect: [10 + k * 9, 19, 16 + k * 9, 24], r: 1 })),
    { kind: "box", at: [14, 6, 28], size: [22, 20, 10], r: 2 },
    { kind: "panel", face: "x", at: 36, rect: [9, 31, 23, 35], r: 1, plate: true },
    { kind: "cyl", at: [16, 16, 38], radius: 4, h: 12, group: "funnel", tone: "accent" },
    { kind: "box", at: [56, 8, 14], size: [16, 10, 8], r: 2.5 },
    { kind: "box", at: [76, 8, 14], size: [16, 10, 8], r: 2.5, group: "car" },
    { kind: "box", at: [79, 9, 22], size: [9, 8, 5], r: 2, group: "car" },
    { kind: "box", at: [96, 4, 10], size: [14, 24, 2], r: 1, group: "ramp" },
  ],
  groups: { ramp: { move: [4, 0, -8] }, car: { move: [18, 0, -6] }, funnel: { move: [0, 0, 6] } },
  mark: "funnel",
};

export default figure;
