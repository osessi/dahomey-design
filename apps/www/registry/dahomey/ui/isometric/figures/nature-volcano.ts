import type { Figure, Part } from "../types";

// A volcano: the cone with its crater, a tongue of lava down the visible flank, smoke rising.
const smoke: Part[] = [
  { kind: "sphere", at: [0, 0, 52], radius: 6, group: "smoke" },
  { kind: "sphere", at: [-4, 6, 60], radius: 7, group: "smoke" },
  { kind: "sphere", at: [2, 2, 68], radius: 8, group: "smoke" },
];

const figure: Figure = {
  slug: "nature-volcano",
  title: "Volcan",
  description: "Un volcan, son cratère et sa coulée de lave : le panache de fumée monte, la lave déborde.",
  category: "nature",
  tags: ["volcan", "lave", "éruption", "cratère", "géologie", "nature", "montagne"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 44, h: 2 },
    { kind: "cyl", at: [0, 0, 0], radius: 36, top: 10, h: 40, rings: [[10, 26], [24, 16]], inset: 0.8 },
    { kind: "panel", face: "z", at: 40, rect: [-8, -8, 8, 8], r: 8, plate: true, tone: "accent" },
    { kind: "line", points: [[6, 6, 40], [10, 12, 28], [16, 14, 18], [22, 22, 6], [26, 26, 0]], strong: true, group: "lava", tone: "accent" },
    { kind: "line", points: [[8, 4, 40], [14, 6, 30], [20, 8, 20]], group: "lava", tone: "accent" },
    ...smoke,
  ],
  groups: { smoke: { move: [0, 0, 8] }, lava: { move: [2, 2, 0] } },
  mark: "smoke",
};

export default figure;
