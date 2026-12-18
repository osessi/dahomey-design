import type { Figure } from "../types";

const figure: Figure = {
  slug: "fichiers-cd-case",
  title: "Disque optique",
  description: "Un disque dans son boîtier ouvert : le disque glisse hors du boîtier, le livret se lève.",
  category: "fichiers",
  tags: ["cd", "dvd", "disque", "gravure", "support", "musique"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, 0, 0], size: [3, 46, 46], r: 1.5 },
    { kind: "box", at: [0, 2, 3], size: [1.4, 42, 40], r: 1, inset: 0.4, group: "booklet" },
    { kind: "panel", face: "x", at: 1.4, rect: [6, 10, 40, 36], r: 1.5, plate: true, group: "booklet" },
    { kind: "box", at: [0, 0, 0], size: [46, 46, 3], r: 1.5 },
    { kind: "panel", face: "z", at: 3, rect: [2, 2, 44, 44], r: 1, plate: true },
    { kind: "cyl", at: [24, 23, 3], radius: 19, h: 1.2, group: "disc", tone: "accent" },
    { kind: "cyl", at: [24, 23, 4.2], radius: 6, h: 0.3, inset: 0.3, group: "disc" },
    { kind: "cyl", at: [24, 23, 4.5], radius: 2.2, h: 0.3, inset: 0.3, group: "disc" },
  ],
  groups: { disc: { move: [16, 6, 6] }, booklet: { move: [0, 0, 14] } },
  mark: "disc",
};

export default figure;
