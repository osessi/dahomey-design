import type { Figure, Part } from "../types";

// An airliner on its runway, nose toward +x, and a boarding stair truck at its front door.
const R = 8;

const figure: Figure = {
  slug: "transport-airliner",
  title: "Avion de ligne",
  description: "Un avion de ligne sur la piste et sa passerelle : l'avion décolle, la passerelle s'écarte de la porte.",
  category: "transport",
  tags: ["avion", "aéroport", "vol", "piste", "voyage", "embarquement"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -40, -3], size: [150, 92, 3], r: 4 },
    ...[-20, 0, 20, 40, 60, 80, 100].map((x): Part => ({ kind: "line", points: [[x, 30, 0.1], [x + 10, 30, 0.1]] })),
    { kind: "slab", points: [[34, -2], [56, -2], [36, -54], [26, -54]], z: R + 2, h: 2, r: 1.5, group: "plane" },
    { kind: "cyl", axis: "x", at: [42, -26, R - 3], radius: 4, h: 12, inset: 0.8, group: "plane" },
    { kind: "slab", points: [[-14, -2], [-4, -2], [-12, -20], [-17, -20]], z: R + 6, h: 1.4, r: 1, group: "plane" },
    { kind: "cyl", axis: "x", at: [-18, 0, R + 4], radius: 3, top: R, h: 16, group: "plane" },
    { kind: "extrude", axis: "y", from: -1, to: 1, profile: [[-18, R + 8], [-4, R + 8], [-12, R + 30], [-19, R + 30]], r: 1.5, group: "plane", tone: "accent" },
    { kind: "cyl", axis: "x", at: [-2, 0, R + 4], radius: R, h: 78, inset: 1.2, group: "plane" },
    { kind: "cyl", axis: "x", at: [76, 0, R + 4], radius: R, top: 2, h: 16, group: "plane" },
    { kind: "dots", points: [6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66].map((x): [number, number, number] => [x, R - 0.5, R + 8]), size: 1, group: "plane" },
    { kind: "panel", face: "y", at: R - 0.2, rect: [68, R - 2, 73, R + 10], r: 1, group: "plane" },
    { kind: "slab", points: [[-14, 2], [-4, 2], [-17, 20], [-12, 20]], z: R + 6, h: 1.4, r: 1, group: "plane" },
    { kind: "slab", points: [[34, 2], [56, 2], [26, 54], [36, 54]], z: R + 2, h: 2, r: 1.5, group: "plane" },
    { kind: "cyl", axis: "x", at: [42, 26, R - 3], radius: 4, h: 12, inset: 0.8, group: "plane" },
    { kind: "line", points: [[20, 2, 0], [20, 2, R - 4]], group: "plane" },
    { kind: "line", points: [[70, 0, 0], [70, 0, R - 4]], group: "plane" },
    { kind: "box", at: [60, 14, 0], size: [20, 12, 6], r: 1.5, group: "stairs" },
    { kind: "extrude", axis: "x", from: 64, to: 76, profile: [[14, 6], [14, 9], [R + 1, R + 13], [R + 1, R + 11]], r: 0.8, group: "stairs" },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "line", points: [[64, 14 - k * 1.2, 9 + k * 2.4], [76, 14 - k * 1.2, 9 + k * 2.4]], group: "stairs" })),
  ],
  groups: { plane: { move: [16, 0, 16] }, stairs: { move: [0, 10, 0] } },
  mark: "stairs",
};

export default figure;
