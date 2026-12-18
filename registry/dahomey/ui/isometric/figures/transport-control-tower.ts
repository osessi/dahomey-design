import type { Figure, Part, Vec3 } from "../types";

// An airport control tower: a shaft, the glazed cab that flares out, its roof, mast and radar.
const mullions = (z0: number, z1: number, r0: number, r1: number): Part[] =>
  [-0.6, -0.2, 0.2, 0.6, 1.0, 1.4, 1.8, 2.2].map((t): Part => {
    const a = t + Math.PI / 4 - 0.6;
    const p = (r: number, z: number): Vec3 => [r * Math.cos(a), r * Math.sin(a), z];
    return { kind: "line", points: [p(r0, z0), p(r1, z1)] };
  }).filter((_, i) => i < 6);

const figure: Figure = {
  slug: "transport-control-tower",
  title: "Tour de contrôle",
  description: "La tour de contrôle d'un aéroport, sa vigie vitrée et son radar : le radar se lève, la balise s'allume.",
  category: "transport",
  tags: ["tour de contrôle", "aéroport", "radar", "aiguilleur", "vigie", "aviation"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -2], size: [60, 60, 2], r: 4 },
    { kind: "box", at: [-18, -18, 0], size: [36, 36, 10], r: 3 },
    { kind: "cyl", at: [0, 0, 10], radius: 8, top: 7, h: 56 },
    ...[24, 38, 52].map((z): Part => ({ kind: "panel", face: "x", at: 5.4, rect: [3, z, 7, z + 4], r: 0.8 })),
    { kind: "cyl", at: [0, 0, 66], radius: 12, top: 16, h: 4 },
    { kind: "cyl", at: [0, 0, 70], radius: 16, top: 19, h: 12, inset: 1.4 },
    ...mullions(70, 82, 16, 19),
    { kind: "cyl", at: [0, 0, 82], radius: 20, top: 14, h: 4 },
    { kind: "line", points: [[4, 4, 86], [4, 4, 100]], strong: true, group: "beacon" },
    { kind: "dots", points: [[4, 4, 101]], level: "on", size: 1.8, group: "beacon" },
    { kind: "cyl", at: [-5, -5, 86], radius: 1.4, h: 6, group: "radar" },
    { kind: "box", at: [-14, -7, 92], size: [18, 4, 5], r: 1.5, group: "radar", tone: "accent" },
  ],
  groups: { radar: { move: [0, 0, 8] }, beacon: { move: [0, 0, 6] } },
  mark: "radar",
};

export default figure;
