import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "factory",
  title: "Usine",
  description: "Une usine à toit en sheds et sa cheminée : au passage du pointeur, la fumée s'élève.",
  category: "industrie",
  tags: ["usine", "industrie", "production", "fabrication", "atelier", "cheminée", "sheds"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -2], size: [84, 58, 2], r: 3 },
    { kind: "cyl", at: [8, 6, 0], radius: 4, h: 42, inset: 0.8 },
    { kind: "box", at: [0, 0, 0], size: [66, 40, 22], r: 1.5 },
    ...[0, 1, 2].map((k): Part => ({ kind: "extrude", axis: "y", from: 0, to: 40, profile: [[k * 22, 22], [k * 22 + 22, 22], [k * 22 + 22, 33]], r: 0.6, ridges: [2], tone: k === 1 ? "accent" : "base" })),
    ...[6, 22, 38, 54].map((x): Part => ({ kind: "panel", face: "y", at: 40, rect: [x, 9, x + 8, 16], r: 1 })),
    { kind: "panel", face: "x", at: 66, rect: [14, 0, 26, 14], r: 1, plate: true, strong: true },
    { kind: "line", points: [[66, 20, 7], [66, 14, 7]] },
    { kind: "sphere", at: [8, 6, 47], radius: 3.5, group: "smoke" },
    { kind: "sphere", at: [5, 3, 53], radius: 4.5, group: "smoke" },
    { kind: "sphere", at: [1, -1, 60], radius: 5.5, group: "smoke", tone: "accent" },
  ],
  groups: { smoke: { move: [-3, -3, 8] } },
};

export default figure;
