import type { Figure, Part } from "../types";

const N = 8;
// From the top step (furthest back) down to the first: back to front.
const steps: Part[] = Array.from({ length: N }, (_, k) => N - 1 - k).map((i) => ({
  kind: "box",
  at: [-i * 9, 0, 0],
  size: [9, 30, (i + 1) * 6],
  r: 1,
  group: `s${i}`,
  tone: i === 0 ? "accent" : "base",
}));

const figure: Figure = {
  slug: "maison-staircase",
  title: "Escalier",
  description: "Un escalier droit et sa rampe : les marches se soulèvent en vague à partir de celle sous le pointeur.",
  category: "maison",
  tags: ["escalier", "marches", "étage", "rampe", "maison", "architecture", "intérieur"],
  pro: false,
  parts: [
    ...steps,
    { kind: "cyl", at: [4, 28, 6], radius: 0.9, h: 20, inset: 0.2 },
    { kind: "cyl", at: [-59, 28, 48], radius: 0.9, h: 20, inset: 0.2 },
    { kind: "line", points: [[4, 28, 26], [-59, 28, 68]], strong: true },
  ],
  groups: Object.fromEntries(Array.from({ length: N }, (_, i) => [`s${i}`, { move: [0, 0, 4] }])),
  mark: "s0",
  spread: 0.7,
};

export default figure;
