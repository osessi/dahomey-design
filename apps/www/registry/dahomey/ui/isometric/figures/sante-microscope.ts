import type { Figure } from "../types";

// A lab microscope seen from the stage side: foot, curved arm, stage with a slide, the tube and its eyepiece.
const figure: Figure = {
  slug: "sante-microscope",
  title: "Microscope",
  description: "Un microscope de laboratoire, sa platine et sa lame : l'oculaire monte à la mise au point, la lame glisse.",
  category: "sante",
  tags: ["microscope", "laboratoire", "analyse", "biologie", "recherche", "santé", "lame"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -22, -2], size: [56, 46, 2], r: 4 },
    { kind: "box", at: [-16, -14, 0], size: [30, 26, 5], r: 4 },
    { kind: "box", at: [-14, -5, 5], size: [8, 10, 34], r: 3 },
    { kind: "cyl", axis: "y", at: [-10, 5, 20], radius: 5, h: 3, inset: 0.6 },
    { kind: "cyl", at: [2, 0, 11], radius: 3, h: 4, inset: 0.4 },
    { kind: "box", at: [-6, -11, 15], size: [20, 22, 2.5], r: 1.5 },
    { kind: "box", at: [-1, -6, 17.5], size: [10, 12, 0.8], r: 0.4, inset: 0.2, group: "slide", tone: "accent" },
    { kind: "box", at: [-12, -4, 36], size: [14, 8, 6], r: 3 },
    { kind: "cyl", at: [2, 0, 24], radius: 2.4, top: 3.2, h: 6, inset: 0.4 },
    { kind: "cyl", at: [2, 0, 30], radius: 4.2, h: 12, inset: 0.6, group: "eye" },
    { kind: "cyl", at: [2, 0, 42], radius: 3, h: 8, inset: 0.5, group: "eye" },
    { kind: "cyl", at: [2, 0, 50], radius: 3.6, h: 3, inset: 0.4, group: "eye" },
  ],
  groups: { eye: { move: [0, 0, 6] }, slide: { move: [0, 6, 0] } },
  mark: "eye",
};

export default figure;
