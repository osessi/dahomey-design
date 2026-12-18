import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-microwave",
  title: "Four à micro-ondes",
  description: "Un four à micro-ondes sur son plan : la porte s'écarte et le bol tourne vers l'avant, le minuteur s'allume.",
  category: "maison",
  tags: ["micro-ondes", "four", "cuisine", "réchauffer", "électroménager", "repas", "plat"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -6, 0], size: [40, 60, 3], r: 1.5 },
    { kind: "box", at: [0, 0, 3], size: [28, 46, 24], r: 2 },
    { kind: "panel", face: "x", at: 28, rect: [3, 6, 31, 24], r: 1.5, plate: true },
    { kind: "cyl", at: [22, 17, 7], radius: 6, top: 7.5, h: 5, inset: 0.6, group: "bowl", tone: "accent" },
    { kind: "panel", face: "x", at: 28, rect: [34, 18, 43, 24], r: 1, plate: true },
    { kind: "dots", points: [[28, 36, 13], [28, 41, 13], [28, 36, 9], [28, 41, 9]], level: "off", size: 1.2 },
    { kind: "dots", points: [[28, 38.5, 21]], level: "on", size: 1.3, group: "timer" },
    { kind: "box", at: [28, 2, 5], size: [2, 30, 20], r: 1.5, inset: 0.4, group: "door" },
    { kind: "panel", face: "x", at: 30, rect: [5, 8, 29, 22], r: 1.5, group: "door" },
    { kind: "line", points: [[30, 31, 9], [30, 31, 21]], strong: true, group: "door" },
  ],
  groups: { door: { move: [4, 22, 0] }, bowl: { move: [4, 0, 3] }, timer: { move: [0, 0, 2] } },
  mark: "door",
};

export default figure;
