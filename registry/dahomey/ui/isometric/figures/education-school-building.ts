import type { Figure, Part } from "../types";

// A village primary school: a long classroom block under a gable roof, its veranda, the flag pole and the bell.
const windows: Part[] = [6, 20, 34, 48].map((y): Part => ({ kind: "panel", face: "x", at: 24, rect: [y, 7, y + 8, 15], r: 0.6 }));
const posts: Part[] = [2, 18, 34, 50, 64].map((y): Part => ({ kind: "cyl", at: [32, y, 0], radius: 0.9, h: 19, inset: 0.2 }));

const figure: Figure = {
  slug: "education-school-building",
  title: "École primaire",
  description: "Une école de village, sa véranda, la cloche et le mât du drapeau : le drapeau monte, la cloche sonne.",
  category: "education",
  tags: ["école", "primaire", "village", "classe", "drapeau", "éducation", "bâtiment"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -10, -2], size: [62, 92, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [24, 66, 22], r: 1 },
    ...windows,
    { kind: "panel", face: "x", at: 24, rect: [28, 0, 33, 14], r: 0.6, plate: true, strong: true },
    ...posts,
    { kind: "extrude", axis: "y", from: -3, to: 69, profile: [[-3, 21], [36, 18], [36, 19.5], [12, 32], [-3, 23]], r: 0.8, ridges: [3], group: "roof", tone: "accent" },
    { kind: "line", points: [[44, -4, 0], [44, -4, 22], [44, 6, 22], [44, 6, 0]], strong: true },
    { kind: "line", points: [[44, 1, 22], [44, 1, 19]], ends: [null, "bell"] },
    { kind: "cyl", at: [44, 1, 13], radius: 3.4, top: 1.6, h: 6, inset: 0.4, group: "bell" },
    { kind: "cyl", at: [48, 66, 0], radius: 0.8, h: 52, inset: 0.2 },
    { kind: "box", at: [48, 66.8, 30], size: [0.6, 12, 8], r: 0.3, inset: 0.1, group: "flag" },
  ],
  groups: { flag: { move: [0, 0, 12] }, bell: { move: [1, 1, 0] }, roof: { move: [0, 0, 6] } },
  mark: "flag",
};

export default figure;
