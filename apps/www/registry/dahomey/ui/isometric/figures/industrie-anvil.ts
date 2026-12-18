import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "industrie-anvil",
  title: "Enclume de forgeron",
  description: "L'enclume du forgeron et sa barre rougie : le marteau se lève pour frapper, la barre chaude se soulève.",
  category: "industrie",
  tags: ["enclume", "forge", "forgeron", "marteau", "métal", "artisanat", "fer"],
  pro: false,
  parts: [
    { kind: "cyl", at: [8, 12, 0], radius: 15, h: 14, inset: 1.2 },
    { kind: "taper", at: [-1, 4, 14], size: [18, 16, 5], top: [12, 10], r: 2 },
    { kind: "box", at: [2, 7, 19], size: [12, 10, 6], r: 1 },
    { kind: "taper", at: [-6, 3, 25], size: [30, 18, 3], top: [34, 20], r: 1.5 },
    { kind: "box", at: [-8, 2, 28], size: [34, 20, 7], r: 1.5 },
    { kind: "cyl", axis: "x", at: [26, 12, 31.5], radius: 4.5, top: 0.6, h: 18, inset: 0.6 },
    { kind: "box", at: [4, 4, 35], size: [26, 4, 3], r: 1.4, group: "bar", tone: "accent" },
    { kind: "dots", points: [[14, 10, 40], [18, 14, 42], [10, 13, 44], [22, 9, 41]], level: "on", size: 1.2, group: "bar" },
    { kind: "line", points: [[-2, 26, 50], [22, 26, 50]], strong: true, group: "hammer" },
    { kind: "box", at: [-6, 22, 44], size: [8, 8, 12], r: 1.5, group: "hammer" },
  ],
  groups: { hammer: { move: [0, 0, 10] }, bar: { move: [0, 0, 6] } },
  mark: "bar",
};

export default figure;
