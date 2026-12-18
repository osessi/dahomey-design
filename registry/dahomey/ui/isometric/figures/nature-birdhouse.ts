import type { Figure } from "../types";

// A birdhouse on a post: box, gable roof, round entrance with a perch, a bird on the roof ridge.
const figure: Figure = {
  slug: "nature-birdhouse",
  title: "Nichoir",
  description: "Un nichoir en bois sur son poteau et l'oiseau posé sur le toit : l'oiseau s'envole, le toit se soulève.",
  category: "nature",
  tags: ["nichoir", "oiseau", "jardin", "bois", "printemps", "nature", "mésange"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 22, h: 2 },
    { kind: "box", at: [-2, -2, 0], size: [4, 4, 40], r: 1 },
    { kind: "box", at: [-10, -10, 40], size: [20, 20, 22], r: 1 },
    { kind: "panel", face: "x", at: 10, rect: [-3, 48, 3, 54], r: 3, plate: true, strong: true },
    { kind: "cyl", axis: "x", at: [10, 0, 45], radius: 0.8, h: 5, inset: 0.1 },
    { kind: "extrude", axis: "y", from: -13, to: 13, profile: [[-13, 60], [13, 60], [0, 72]], r: 0.8, ridges: [2], group: "roof", tone: "accent" },
    { kind: "cyl", at: [0, 2, 72], radius: 3.4, top: 2.4, h: 4, inset: 0.3, group: "bird" },
    { kind: "sphere", at: [2, 4, 78], radius: 2.6, group: "bird" },
    { kind: "cyl", axis: "x", at: [4, 4, 78], radius: 0.8, top: 0.2, h: 2.4, inset: 0.1, group: "bird" },
    { kind: "line", points: [[-2, 0, 74], [-6, -4, 74]], strong: true, group: "bird" },
  ],
  groups: { bird: { move: [6, -6, 10] }, roof: { move: [0, 0, 6] } },
  mark: "bird",
};

export default figure;
