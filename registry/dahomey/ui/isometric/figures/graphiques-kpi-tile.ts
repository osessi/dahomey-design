import type { Figure, Part, Vec3 } from "../types";

const spark: Vec3[] = [6, 10, 8, 14, 12, 18, 22].map((v, k): Vec3 => [6 + k * 5, 38 - v, 5]);

const figure: Figure = {
  slug: "graphiques-kpi-tile",
  title: "Tuile d'indicateur",
  description: "Une tuile d'indicateur clé avec sa courbe : la flèche de hausse monte, la jauge de l'objectif avance.",
  category: "graphiques",
  tags: ["kpi", "indicateur", "tableau de bord", "hausse", "métrique", "objectif"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [54, 44, 5], r: 4 },
    { kind: "panel", face: "z", at: 5, rect: [6, 4, 30, 9], r: 2.5, plate: true },
    { kind: "line", points: spark, strong: true, group: "spark" },
    { kind: "dots", points: [spark[spark.length - 1]], level: "on", size: 1.8, group: "spark" },
    { kind: "panel", face: "z", at: 5, rect: [44, 4, 50, 40], r: 3, plate: true },
    { kind: "box", at: [44.5, 18, 5], size: [5, 21.5, 1.6], r: 2.2, inset: 0.4, group: "goal" },
    { kind: "extrude", axis: "y", from: 6, to: 9, profile: [[33, 5], [37, 5], [37, 14], [33, 14]], r: 0.6, group: "arrow", tone: "accent" },
    { kind: "extrude", axis: "y", from: 6, to: 9, profile: [[29, 14], [41, 14], [35, 21]], r: 0.8, group: "arrow", tone: "accent" },
  ],
  groups: { arrow: { move: [0, 0, 8] }, goal: { move: [0, -12, 0] }, spark: { move: [0, 0, 4] } },
  mark: "arrow",
};

export default figure;
