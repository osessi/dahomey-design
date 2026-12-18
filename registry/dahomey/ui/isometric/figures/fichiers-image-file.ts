import type { Figure } from "../types";

const figure: Figure = {
  slug: "fichiers-image-file",
  title: "Fichier image",
  description: "Un fichier image debout, montagnes et soleil : le soleil se lève, la grande montagne avance.",
  category: "fichiers",
  tags: ["image", "photo", "fichier", "galerie", "média", "illustration"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [4, 50, 60], r: 3 },
    { kind: "panel", face: "x", at: 4, rect: [4, 6, 46, 54], r: 2, plate: true },
    { kind: "cyl", axis: "x", at: [4, 34, 42], radius: 5.5, h: 1.5, group: "sun" },
    { kind: "extrude", axis: "x", from: 4, to: 5.5, profile: [[22, 8], [44, 8], [36, 28]], r: 1.2, group: "small" },
    { kind: "extrude", axis: "x", from: 4.5, to: 7, profile: [[6, 8], [34, 8], [17, 38]], r: 1.4, group: "peak", tone: "accent" },
  ],
  groups: { sun: { move: [0, 0, 8] }, peak: { move: [6, 0, 0] }, small: { move: [4, 0, 2] } },
  mark: "sun",
};

export default figure;
