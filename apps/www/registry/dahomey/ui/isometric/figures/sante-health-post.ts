import type { Figure, Part } from "../types";

// A rural health post: a low building with a deep veranda, a water tank on its stand, a bench outside.
const posts: Part[] = [0, 1, 2, 3].map((i): Part => ({ kind: "cyl", at: [34, 2 + i * 14, 0], radius: 0.9, h: 20, inset: 0.2 }));

const figure: Figure = {
  slug: "sante-health-post",
  title: "Centre de santé",
  description: "Un centre de santé de village, sa véranda et son château d'eau : la citerne se remplit et monte, le toit se lève.",
  category: "sante",
  tags: ["centre de santé", "dispensaire", "village", "soins primaires", "santé", "rural", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -14, -2], size: [76, 72, 2], r: 3 },
    ...[-26, -14].flatMap((x): Part[] => [-10, 2].map((y): Part => ({ kind: "cyl", at: [x, y, 0], radius: 0.9, h: 26, inset: 0.2 }))),
    { kind: "box", at: [-28, -12, 26], size: [16, 16, 2], r: 0.6, inset: 0.3 },
    { kind: "cyl", at: [-20, -4, 28], radius: 7, h: 12, inset: 0.8, group: "tank" },
    { kind: "line", points: [[-14, -2, 30], [-6, -2, 30], [-2, 6, 18]] },
    { kind: "box", at: [0, 0, 0], size: [26, 54, 20], r: 1 },
    { kind: "panel", face: "x", at: 26, rect: [22, 0, 32, 14], r: 0.6, plate: true, strong: true },
    { kind: "panel", face: "x", at: 26, rect: [6, 7, 14, 14], r: 0.6 },
    { kind: "panel", face: "x", at: 26, rect: [40, 7, 48, 14], r: 0.6 },
    { kind: "box", at: [26.2, 24, 15], size: [1, 6, 2], r: 0.3, inset: 0.1, tone: "accent" },
    { kind: "box", at: [26.2, 26, 13], size: [1, 2, 6], r: 0.3, inset: 0.1, tone: "accent" },
    ...posts,
    { kind: "taper", at: [-3, -4, 19], size: [40, 62, 10], top: [10, 46], r: 1.5, group: "roof", tone: "accent" },
    { kind: "box", at: [38, 38, 0], size: [5, 16, 5], r: 1 },
  ],
  groups: { tank: { move: [0, 0, 6] }, roof: { move: [0, 0, 8] } },
  mark: "roof",
};

export default figure;
