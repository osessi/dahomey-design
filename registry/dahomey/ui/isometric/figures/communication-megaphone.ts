import type { Figure, Part, Vec3 } from "../types";

// A megaphone pointing +x, its pistol grip below, and three sound arcs ahead of the bell.
const wave = (x: number, r: number): Vec3[] => Array.from({ length: 13 }, (_, k): Vec3 => {
  const a = -1 + (2 * k) / 12;
  return [x, r * Math.sin(a), 30 + r * Math.cos(a) - r * 0.55];
});

const figure: Figure = {
  slug: "communication-megaphone",
  title: "Mégaphone",
  description: "Un mégaphone à poignée et ses ondes : l'onde sous le pointeur s'éloigne, le pavillon se lève.",
  category: "communication",
  tags: ["mégaphone", "annonce", "porte-voix", "campagne", "message", "diffusion"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -24, -3], size: [120, 48, 3], r: 4 },
    { kind: "box", at: [4, -3, 6], size: [8, 6, 20], r: 2.5, group: "horn" },
    { kind: "box", at: [14, -1.2, 14], size: [2.4, 2.4, 7], r: 1, group: "horn" },
    { kind: "cyl", axis: "x", at: [-8, 0, 30], radius: 7, h: 14, inset: 1, group: "horn" },
    { kind: "cyl", axis: "x", at: [6, 0, 30], radius: 7, top: 20, h: 32, inset: 1.6, group: "horn", tone: "accent" },
    ...[0, 1, 2].map((k): Part => ({ kind: "line", points: wave(46 + k * 12, 16 + k * 6), strong: k === 0, group: `w${k}` })),
  ],
  groups: { horn: { move: [0, 0, 6] }, w0: { move: [8, 0, 0] }, w1: { move: [8, 0, 0] }, w2: { move: [8, 0, 0] } },
  mark: "w0",
  spread: 0.5,
};

export default figure;
