import type { Figure, Part } from "../types";

const figure: Figure = {
  slug: "industrie-toolbox",
  title: "Caisse à outils",
  description: "Une caisse à outils à plateaux en cascade : les plateaux s'écartent et le tournevis se soulève.",
  category: "industrie",
  tags: ["outils", "caisse à outils", "bricolage", "maintenance", "atelier", "réparation"],
  pro: false,
  parts: [
    { kind: "box", at: [0, -1, 14], size: [44, 11, 6], r: 1, group: "back" },
    { kind: "panel", face: "z", at: 20, rect: [1.5, 0.5, 42.5, 8.5], r: 0.8, plate: true, group: "back" },
    { kind: "box", at: [4, 2, 20], size: [10, 4, 3], r: 0.8, group: "back" },
    { kind: "box", at: [0, 0, 0], size: [44, 22, 14], r: 1.5 },
    { kind: "panel", face: "y", at: 22, rect: [18, 6, 26, 10], r: 1, plate: true, strong: true },
    { kind: "box", at: [0, 11, 14], size: [44, 11, 6], r: 1, group: "front", tone: "accent" },
    { kind: "panel", face: "z", at: 20, rect: [1.5, 12.5, 42.5, 20.5], r: 0.8, plate: true, group: "front" },
    { kind: "cyl", at: [10, 16.5, 20], radius: 2.5, h: 2.5, inset: 0.5, group: "front" },
    { kind: "box", at: [22, 14, 20], size: [14, 5, 2], r: 0.8, group: "front" },
    { kind: "line", points: [[12, 11, 22], [14, 11, 30], [30, 11, 30], [32, 11, 22]], strong: true },
    { kind: "cyl", axis: "x", at: [52, 18, 2.5], radius: 2.5, h: 11, inset: 0.6, group: "driver" },
    { kind: "cyl", axis: "x", at: [63, 18, 2.5], radius: 0.7, h: 14, inset: 0.2, group: "driver" },
  ],
  groups: { back: { move: [0, -7, 6] }, front: { move: [0, 8, 6] }, driver: { move: [0, 0, 6] } },
  mark: "front",
};

export default figure;
