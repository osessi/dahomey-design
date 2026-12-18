import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "fichiers-cassette",
  title: "Fichier audio",
  description: "Une cassette pour le fichier audio : la bobine sous le pointeur se soulève de sa fenêtre.",
  category: "fichiers",
  tags: ["audio", "son", "musique", "cassette", "podcast", "enregistrement"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [38, 62, 7], r: 3 },
    { kind: "panel", face: "z", at: 7, rect: [4, 5, 26, 57], r: 2, plate: true },
    { kind: "panel", face: "z", at: 7, rect: [9, 16, 21, 46], r: 5, strong: true },
    { kind: "taper", at: [30, 14, 7], size: [6, 34, 2], top: [4, 28], r: 1 },
    ...[
      [15, 22, "r0"],
      [15, 40, "r1"],
    ].flatMap(([x, y, g]): Part[] => [
      { kind: "cyl", at: [x as number, y as number, 7], radius: 6.5, h: 1.6, group: g as string, tone: g === "r1" ? "accent" : "base" },
      { kind: "cyl", at: [x as number, y as number, 8.6], radius: 2.6, h: 0.6, inset: 0.3, group: g as string },
    ]),
  ],
  groups: { r0: { move: [0, 0, 8] }, r1: { move: [0, 0, 8] } },
  mark: "r1",
};

export default figure;
