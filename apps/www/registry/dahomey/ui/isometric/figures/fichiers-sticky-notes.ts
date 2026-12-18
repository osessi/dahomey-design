import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-sticky-notes",
  title: "Notes adhésives",
  description: "Deux blocs de notes adhésives : la note du dessus se décolle et s'envole d'un cran.",
  category: "fichiers",
  tags: ["post-it", "note", "mémo", "rappel", "pense-bête", "bureau"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [30, 30, 10], r: 1 },
    ...[2, 4, 6, 8].map((z): Part => ({ kind: "line", points: [[30, 1, z], [30, 29, z]] })),
    { kind: "box", at: [0, 0, 10], size: [30, 30, 0.8], r: 1, inset: 0.3, group: "n0", tone: "accent" },
    ...[8, 14, 20].map((x, k): Part => ({ kind: "line", points: [[x, 6, 10.8], [x, k === 2 ? 16 : 24, 10.8]], group: "n0" })),
    { kind: "box", at: [26, 34, 0], size: [24, 24, 6], r: 1 },
    { kind: "box", at: [26, 34, 6], size: [24, 24, 0.8], r: 1, inset: 0.3, group: "n1" },
    { kind: "line", points: [[33, 40, 6.8], [33, 52, 6.8]], group: "n1" },
  ],
  groups: { n0: { move: [8, -6, 14] }, n1: { move: [6, 4, 10] } },
  mark: "n0",
};

export default figure;
