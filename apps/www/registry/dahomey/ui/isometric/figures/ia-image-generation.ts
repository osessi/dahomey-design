import type { Figure, Part } from "../types";

// Generated images: three framed pictures standing in a row on a tray, and the prompt bar in front.
const frame = (x: number, k: number, g: string, accent = false): Part[] => [
  { kind: "box", at: [x, 0, 4], size: [34, 3, 30], r: 2, group: g, tone: accent ? "accent" : "base" },
  { kind: "panel", face: "y", at: 3, rect: [x + 3, 7, x + 31, 31], r: 1.5, plate: true, group: g },
  { kind: "line", points: [[x + 4, 3.1, 9], [x + 13, 3.1, 20 + k], [x + 19, 3.1, 14], [x + 24, 3.1, 19], [x + 30, 3.1, 9]], strong: true, group: g },
  { kind: "line", closed: true, points: Array.from({ length: 16 }, (_, i): [number, number, number] => [x + 24 + 3 * Math.cos((i / 16) * Math.PI * 2), 3.1, 26 + 3 * Math.sin((i / 16) * Math.PI * 2)]), group: g },
];

const figure: Figure = {
  slug: "ia-image-generation",
  title: "Génération d'images",
  description: "Trois images générées dressées sur un plateau, et la barre de requête : l'image sous le pointeur se lève.",
  category: "ia",
  tags: ["image", "génération", "création", "prompt", "illustration", "ia"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -8, 0], size: [130, 50, 4], r: 4 },
    ...frame(0, 0, "f0"),
    ...frame(40, 4, "f1", true),
    ...frame(80, -2, "f2"),
    { kind: "box", at: [6, 18, 4], size: [106, 14, 3], r: 5, group: "prompt" },
    { kind: "line", points: [[14, 25, 7.1], [70, 25, 7.1]], group: "prompt" },
    { kind: "box", at: [96, 20, 7], size: [12, 10, 2], r: 3, group: "prompt", tone: "accent" },
  ],
  groups: { f0: { move: [0, 0, 10] }, f1: { move: [0, 0, 10] }, f2: { move: [0, 0, 10] }, prompt: { move: [0, 6, 0] } },
  mark: "f1",
};

export default figure;
