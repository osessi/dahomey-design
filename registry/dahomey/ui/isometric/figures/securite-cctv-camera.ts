import type { Figure } from "../types";

// A surveillance camera on a wall bracket, looking toward +x, with its hood and recording light.
const figure: Figure = {
  slug: "securite-cctv-camera",
  title: "Caméra de surveillance",
  description: "Une caméra de surveillance sur sa potence murale : la caméra pivote vers le pointeur, la visière se lève.",
  category: "securite",
  tags: ["caméra", "vidéosurveillance", "surveillance", "enregistrement", "sécurité", "cctv"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -6, 0], size: [70, 6, 74], r: 2 },
    { kind: "box", at: [6, 0, 34], size: [12, 3, 16], r: 1.5 },
    { kind: "cyl", axis: "y", at: [12, 3, 42], radius: 2, h: 16 },
    { kind: "cyl", at: [12, 19, 42], radius: 2, h: 8 },
    { kind: "box", at: [4, 12, 50], size: [40, 14, 14], r: 4, group: "cam" },
    { kind: "cyl", axis: "x", at: [44, 19, 57], radius: 6, h: 4, inset: 1, group: "cam", tone: "accent" },
    { kind: "cyl", axis: "x", at: [48, 19, 57], radius: 3.4, h: 0.6, inset: 0.6, group: "cam" },
    { kind: "dots", points: [[44, 25, 61]], level: "on", size: 1.4, group: "cam" },
    { kind: "box", at: [2, 10, 64], size: [48, 18, 2.4], r: 1.5, group: "hood" },
  ],
  groups: { cam: { move: [0, 6, -3] }, hood: { move: [0, 0, 5] } },
  mark: "cam",
};

export default figure;
