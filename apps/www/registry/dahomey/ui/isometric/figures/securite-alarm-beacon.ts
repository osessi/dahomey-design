import type { Figure, Part } from "../types";

// A warning beacon on its base: a ribbed dome over a lamp, light rays drawn as short strokes.
const figure: Figure = {
  slug: "securite-alarm-beacon",
  title: "Gyrophare d'alarme",
  description: "Un gyrophare d'alarme sur son socle : le dôme se lève sur sa lampe, les rayons s'écartent.",
  category: "securite",
  tags: ["alarme", "gyrophare", "alerte", "intrusion", "sirène", "incident"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 34, h: 3, inset: 1.2 },
    { kind: "cyl", at: [0, 0, 0], radius: 18, top: 16, h: 10, inset: 1.2 },
    { kind: "cyl", at: [0, 0, 10], radius: 5, h: 18 },
    { kind: "box", at: [-2, -8, 14], size: [4, 16, 8], r: 1.5 },
    { kind: "cyl", at: [0, 0, 10], radius: 15, h: 30, rings: [[18, 14.5], [24, 12], [28, 8]], top: 4, inset: 1, group: "dome", tone: "accent" },
    ...[-1, 0, 1].map((k): Part => {
      const a = -Math.PI / 4 + k * 0.45;
      return { kind: "line", points: [[20 * Math.cos(a), 20 * Math.sin(a), 26 + k * 6], [32 * Math.cos(a), 32 * Math.sin(a), 28 + k * 10]], strong: k === 0, group: "rays" };
    }),
  ],
  groups: { dome: { move: [0, 0, 8] }, rays: { move: [4, 4, 2] } },
  mark: "dome",
};

export default figure;
