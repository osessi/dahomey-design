import type { Figure, Part } from "../types";

// A progress stepper rising toward the far corner: four steps on a track, two done, the next one raised.
const STEP = 30;
const node = (k: number, done: boolean, g: string): Part[] => [
  { kind: "cyl", at: [0, -k * STEP, 4], radius: 9, h: 4, inset: 1, group: g, tone: done ? "accent" : "base" },
  { kind: "cyl", at: [0, -k * STEP, 8], radius: 4, h: 1, inset: 0.5, group: g },
];

const figure: Figure = {
  slug: "interface-stepper",
  title: "Étapes de progression",
  description: "Un indicateur d'étapes, deux franchies et deux à venir : l'étape sous le pointeur se soulève de sa piste.",
  category: "interface",
  tags: ["étapes", "progression", "parcours", "onboarding", "assistant", "ui"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -3 * STEP - 16, 0], size: [66, 3 * STEP + 32, 4], r: 8 },
    { kind: "box", at: [-1.5, -3 * STEP, 4], size: [3, 3 * STEP, 1], r: 0.6, inset: 0.2 },
    { kind: "box", at: [-1.5, -1 * STEP, 4], size: [3, STEP, 1.4], r: 0.6, inset: 0.2, tone: "accent" },
    ...node(3, false, "s3"),
    ...node(2, false, "s2"),
    ...node(1, true, "s1"),
    ...node(0, true, "s0"),
    { kind: "line", points: [[20, 0, 4.1], [40, 0, 4.1]] },
    { kind: "line", points: [[20, -STEP, 4.1], [36, -STEP, 4.1]] },
    { kind: "line", points: [[20, -2 * STEP, 4.1], [42, -2 * STEP, 4.1]], strong: true },
    { kind: "line", points: [[20, -3 * STEP, 4.1], [34, -3 * STEP, 4.1]] },
  ],
  groups: { s0: { move: [0, 0, 6] }, s1: { move: [0, 0, 6] }, s2: { move: [0, 0, 10] }, s3: { move: [0, 0, 6] } },
  mark: "s2",
};

export default figure;
