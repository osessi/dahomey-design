import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-floor-lamp",
  title: "Lampadaire et guéridon",
  description: "Un lampadaire à abat-jour près d'un guéridon : l'abat-jour se lève, le livre et la tasse se soulèvent.",
  category: "maison",
  tags: ["lampadaire", "lampe", "lumière", "guéridon", "salon", "lecture", "abat-jour"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 10, top: 9, h: 2.5, inset: 0.6 },
    { kind: "cyl", at: [0, 0, 2.5], radius: 1.2, h: 58, inset: 0.3 },
    { kind: "cyl", at: [0, 0, 52], radius: 3, h: 4, inset: 0.4, group: "shade" },
    { kind: "cyl", at: [0, 0, 56], radius: 16, top: 10, h: 16, inset: 1, group: "shade", tone: "accent" },
    { kind: "cyl", at: [22, 26, 0], radius: 6, top: 4, h: 2, inset: 0.5 },
    { kind: "cyl", at: [22, 26, 2], radius: 1.4, h: 22, inset: 0.3 },
    { kind: "cyl", at: [22, 26, 24], radius: 13, h: 2, inset: 0.8 },
    { kind: "box", at: [15, 20, 26], size: [12, 9, 2.5], r: 0.8, inset: 0.4, group: "book" },
    { kind: "box", at: [16, 20.5, 28.5], size: [10, 8, 2], r: 0.8, inset: 0.4, group: "book" },
    { kind: "cyl", at: [26, 33, 26], radius: 2.6, h: 4.5, inset: 0.5, group: "cup" },
  ],
  groups: { shade: { move: [0, 0, 8] }, book: { move: [0, 0, 6] }, cup: { move: [0, 0, 6] } },
  mark: "shade",
};

export default figure;
