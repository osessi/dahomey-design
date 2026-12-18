import type { Figure, Part } from "../types";

/** Diagonal stripes on the near face of a bar spanning y 0–52 between z0 and z1. */
const stripes = (x: number, z0: number, z1: number, group?: string): Part[] =>
  [4, 16, 28, 40].map((y): Part => ({ kind: "extrude", axis: "x", from: x, to: x + 0.4, profile: [[y, z0], [y + 6, z0], [y + 10, z1], [y + 4, z1]], r: 0.3, group, tone: "accent" }));

const figure: Figure = {
  slug: "fichiers-clapperboard",
  title: "Fichier vidéo",
  description: "Un clap de cinéma pour le fichier vidéo : la claquette se lève, la bobine se soulève.",
  category: "fichiers",
  tags: ["vidéo", "film", "clap", "média", "tournage", "montage"],
  pro: false,
  parts: [
    { kind: "cyl", at: [-14, 64, 0], radius: 12, h: 4, group: "reel" },
    { kind: "cyl", at: [-14, 64, 4], radius: 2.5, h: 1, inset: 0.4, group: "reel" },
    { kind: "dots", points: [[-14, 57, 4], [-7, 64, 4], [-14, 71, 4], [-21, 64, 4]], level: "m", size: 1.6, group: "reel" },
    { kind: "box", at: [0, 0, 0], size: [4, 52, 36], r: 2 },
    ...[10, 18, 26].map((z, k): Part => ({ kind: "line", points: [[4, 6, z], [4, k === 2 ? 30 : 46, z]] })),
    { kind: "box", at: [0, 0, 36], size: [4, 52, 6], r: 1 },
    ...stripes(4, 36, 42),
    { kind: "box", at: [0, 0, 43], size: [4, 52, 6], r: 1, group: "arm" },
    ...stripes(4, 43, 49, "arm"),
  ],
  groups: { arm: { move: [0, 0, 10] }, reel: { move: [0, 0, 8] } },
  mark: "arm",
};

export default figure;
