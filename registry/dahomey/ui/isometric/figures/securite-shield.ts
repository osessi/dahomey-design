import type { Figure } from "../types";

// A shield standing on a plinth, facing +y: a pointed outline, a raised inner plate and a keyhole emblem.
const outline: [number, number][] = [[0, 70], [50, 70], [50, 40], [25, 8], [0, 40]];
const inset = (k: number): [number, number][] => outline.map(([x, z]) => [25 + (x - 25) * k, 42 + (z - 42) * k]);

const figure: Figure = {
  slug: "securite-shield",
  title: "Bouclier de protection",
  description: "Un bouclier dressé sur son socle : la plaque intérieure s'avance, le bouclier entier se lève.",
  category: "securite",
  tags: ["bouclier", "protection", "sécurité", "défense", "confiance", "antivirus"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -10, 0], size: [70, 34, 6], r: 3 },
    { kind: "extrude", axis: "y", from: 0, to: 8, profile: outline, r: 3, group: "shield" },
    { kind: "extrude", axis: "y", from: 8, to: 11, profile: inset(0.78), r: 3, group: "plate", tone: "accent" },
    { kind: "line", closed: true, points: Array.from({ length: 24 }, (_, k): [number, number, number] => [25 + 5 * Math.cos((k / 24) * Math.PI * 2), 11.1, 50 + 5 * Math.sin((k / 24) * Math.PI * 2)]), strong: true, group: "plate" },
    { kind: "line", closed: true, points: [[23, 11.1, 46], [27, 11.1, 46], [28.5, 11.1, 34], [21.5, 11.1, 34]], strong: true, group: "plate" },
  ],
  groups: { plate: { move: [0, 8, 0] }, shield: { move: [0, 0, 6] } },
  mark: "plate",
  spread: 1,
};

export default figure;
