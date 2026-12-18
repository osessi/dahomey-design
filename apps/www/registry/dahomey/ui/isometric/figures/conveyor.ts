import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.4, h: 10, inset: 0.4 });

const figure: Figure = {
  slug: "conveyor",
  title: "Tapis roulant",
  description: "Un convoyeur chargé de colis : le colis sous le pointeur avance sur le tapis, les autres suivent.",
  category: "logistique",
  tags: ["convoyeur", "tapis roulant", "tri", "entrepôt", "colis", "chaîne", "automatisation"],
  pro: false,
  parts: [
    leg(4, 3),
    leg(86, 3),
    leg(4, 21),
    { kind: "box", at: [0, 0, 10], size: [92, 24, 5], r: 2.5 },
    ...[12, 24, 36, 48, 60, 72, 84].map((x): Part => ({ kind: "line", points: [[x, 2, 15], [x, 22, 15]] })),
    leg(86, 21),
    { kind: "box", at: [4, 4, 15], size: [16, 16, 12], r: 1, group: "a" },
    { kind: "box", at: [30, 5, 15], size: [14, 14, 16], r: 1, group: "b", tone: "accent" },
    { kind: "box", at: [54, 3, 15], size: [18, 18, 10], r: 1, group: "c" },
  ],
  groups: { a: { move: [12, 0, 0] }, b: { move: [12, 0, 0] }, c: { move: [12, 0, 0] } },
  mark: "b",
  spread: 0.6,
};

export default figure;
