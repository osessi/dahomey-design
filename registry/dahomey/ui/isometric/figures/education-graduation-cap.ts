import type { Figure } from "../types";

// A mortarboard on a stack of two books, its tassel on a cord, and a rolled diploma tied with a ribbon.
const figure: Figure = {
  slug: "education-graduation-cap",
  title: "Toque et diplôme",
  description: "La toque des diplômés, son gland et le diplôme roulé : la toque s'envole, le diplôme se soulève.",
  category: "education",
  tags: ["diplôme", "toque", "remise des diplômes", "université", "réussite", "éducation", "étudiant"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -2], size: [66, 64, 2], r: 4 },
    { kind: "cyl", axis: "y", at: [20, -22, 4], radius: 4, h: 34, inset: 0.6, group: "scroll" },
    { kind: "cyl", axis: "y", at: [20, -6, 4], radius: 4.4, h: 3, inset: 0.4, group: "scroll", tone: "accent" },
    { kind: "box", at: [-18, -16, 0], size: [26, 30, 5], r: 1 },
    { kind: "box", at: [-17, -15, 5], size: [24, 28, 4], r: 1 },
    { kind: "cyl", at: [-5, -1, 9], radius: 9, top: 10, h: 8, inset: 0.8, group: "cap" },
    { kind: "box", at: [-19, -15, 17], size: [28, 28, 1.6], r: 0.8, inset: 0.4, group: "cap", tone: "accent" },
    { kind: "dots", points: [[-5, -1, 18.8]], size: 1.6, group: "cap" },
    { kind: "line", points: [[-5, -1, 18.8], [9, 11, 18.7]], strong: true, group: "cap" },
    { kind: "line", points: [[9, 11, 18.7], [9, 13, 10]], strong: true, group: "cap" },
    { kind: "cyl", at: [9, 13, 5], radius: 1.6, top: 0.6, h: 5, inset: 0.2, group: "cap" },
  ],
  groups: { cap: { move: [0, 0, 10] }, scroll: { move: [0, 0, 6] } },
  mark: "cap",
};

export default figure;
