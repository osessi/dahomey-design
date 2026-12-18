import type { Figure } from "../types";

// A school lab bench: an Erlenmeyer flask on a tripod over a burner, a beaker and a flask stand.
const figure: Figure = {
  slug: "education-chemistry",
  title: "Travaux pratiques de chimie",
  description: "Une paillasse de travaux pratiques, fiole jaugée, bécher et bec Bunsen : la fiole bout et se soulève.",
  category: "education",
  tags: ["chimie", "laboratoire", "fiole", "bécher", "expérience", "travaux pratiques", "éducation"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -34, -3], size: [64, 70, 3], r: 3 },
    { kind: "cyl", at: [-16, 16, 0], radius: 6, h: 18, inset: 0.6, group: "beaker" },
    { kind: "cyl", at: [-16, 16, 0], radius: 5.4, h: 9, inset: 0.4, group: "beaker" },
    { kind: "cyl", at: [8, 4, 0], radius: 5, top: 4, h: 3, inset: 0.4 },
    { kind: "cyl", at: [8, 4, 3], radius: 1.6, h: 9, inset: 0.3 },
    { kind: "cyl", at: [8, 4, 12], radius: 2, top: 0.4, h: 5, inset: 0.2, tone: "accent", group: "flame" },
    { kind: "line", points: [[0, -4, 0], [3, 0, 20]], strong: true },
    { kind: "line", points: [[17, 2, 0], [13, 3, 20]], strong: true },
    { kind: "line", points: [[4, 14, 0], [6, 9, 20]], strong: true },
    { kind: "cyl", at: [8, 4, 20], radius: 9, h: 1, inset: 0.3 },
    { kind: "cyl", at: [8, 4, 21], radius: 9, top: 3, h: 14, inset: 0.6, group: "flask" },
    { kind: "cyl", at: [8, 4, 35], radius: 3, h: 8, inset: 0.4, group: "flask" },
    { kind: "cyl", at: [8, 4, 21], radius: 8, top: 5, h: 5, inset: 0.4, group: "flask", tone: "accent" },
    { kind: "dots", points: [[6, 4, 46], [9, 3, 50], [7, 5, 54]], level: "off", size: 1.4, group: "flask" },
    { kind: "cyl", at: [22, -18, 0], radius: 3, h: 22, inset: 0.4, group: "tube" },
    { kind: "cyl", at: [22, -18, 0], radius: 2.6, h: 8, inset: 0.3, group: "tube" },
  ],
  groups: { flask: { move: [0, 0, 6] }, beaker: { move: [0, 0, 5] }, tube: { move: [0, 0, 8] }, flame: { move: [0, 0, 2] } },
  mark: "flask",
};

export default figure;
