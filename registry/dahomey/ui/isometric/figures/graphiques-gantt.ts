import type { Figure, Part } from "../types";

// Tasks as [row, start, length].
const tasks: [number, number, number][] = [
  [0, 4, 18],
  [1, 16, 22],
  [2, 30, 16],
  [3, 40, 20],
];

const figure: Figure = {
  slug: "graphiques-gantt",
  title: "Diagramme de Gantt",
  description: "Un planning de Gantt et son jalon : la tâche sous le pointeur glisse le long du calendrier.",
  category: "graphiques",
  tags: ["gantt", "planning", "calendrier", "tâches", "projet", "jalon"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, -3], size: [72, 50, 3], r: 3 },
    ...[12, 24, 36, 48, 60].map((x): Part => ({ kind: "line", points: [[x, 2, 0], [x, 48, 0]] })),
    { kind: "line", points: [[52, 2, 0], [52, 48, 0]], strong: true },
    ...tasks.map(([row, x, len], i): Part => ({ kind: "box", at: [x, 5 + row * 11, 0], size: [len, 7, 3.5], r: 3, inset: 0.6, group: `t${i}`, tone: i === 2 ? "accent" : "base" })),
    { kind: "slab", points: [[64, 40], [68, 44], [64, 48], [60, 44]], z: 0, h: 4, r: 0.6, group: "goal" },
  ],
  groups: { t0: { move: [6, 0, 0] }, t1: { move: [6, 0, 0] }, t2: { move: [6, 0, 0] }, t3: { move: [6, 0, 0] }, goal: { move: [0, 0, 8] } },
  mark: "t2",
};

export default figure;
