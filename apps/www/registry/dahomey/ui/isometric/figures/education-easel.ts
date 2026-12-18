import type { Figure } from "../types";

// An art-class easel holding a canvas with a simple landscape, a palette and a jar of brushes at its foot.
const figure: Figure = {
  slug: "education-easel",
  title: "Chevalet de peinture",
  description: "Un chevalet de cours d'arts plastiques, sa toile, la palette et le pot de pinceaux : la toile se soulève, un pinceau sort.",
  category: "education",
  tags: ["chevalet", "peinture", "arts plastiques", "toile", "dessin", "école", "éducation"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -36, -2], size: [56, 72, 2], r: 3 },
    { kind: "line", points: [[-22, 0, 0], [-6, 0, 62]], strong: true },
    { kind: "line", points: [[6, -18, 0], [-4, -4, 62]], strong: true },
    { kind: "line", points: [[6, 18, 0], [-4, 4, 62]], strong: true },
    { kind: "box", at: [-2, -24, 18], size: [8, 48, 2], r: 0.6, inset: 0.2 },
    { kind: "box", at: [-1, -20, 20], size: [3, 40, 34], r: 1, group: "canvas" },
    { kind: "panel", face: "x", at: 2, rect: [-18, 22, 18, 52], r: 0.6, plate: true, group: "canvas" },
    { kind: "line", points: [[2.1, -18, 30], [2.1, -8, 40], [2.1, 0, 33], [2.1, 8, 42], [2.1, 18, 32]], group: "canvas" },
    { kind: "cyl", axis: "x", at: [2, 10, 46], radius: 3, h: 0.2, inset: 0.2, group: "canvas", tone: "accent" },
    { kind: "slab", points: [[12, -30], [26, -26], [28, -16], [18, -12], [10, -18]], z: 0, h: 1.4, r: 3, group: "palette" },
    { kind: "dots", points: [[16, -24, 1.6], [21, -23, 1.6], [23, -18, 1.6]], level: "on", size: 1.6, group: "palette" },
    { kind: "cyl", at: [18, 22, 0], radius: 4, h: 9, inset: 0.5 },
    { kind: "line", points: [[18, 22, 9], [17, 21, 20]], strong: true },
    { kind: "line", points: [[19, 23, 9], [20, 24, 22]], strong: true, group: "brush" },
  ],
  groups: { canvas: { move: [0, 0, 5] }, brush: { move: [0, 0, 6] }, palette: { move: [0, 0, 4] } },
  mark: "canvas",
};

export default figure;
