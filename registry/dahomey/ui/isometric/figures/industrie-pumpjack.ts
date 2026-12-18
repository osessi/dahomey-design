import type { Figure } from "../types";

const head: [number, number][] = [[52, 33], [57, 30], [61, 36], [61, 46], [56, 48], [52, 44]];

const figure: Figure = {
  slug: "industrie-pumpjack",
  title: "Chevalet de pompage",
  description: "Une pompe à balancier sur son puits : la tête de cheval plonge pendant que l'arrière du balancier remonte.",
  category: "industrie",
  tags: ["pétrole", "puits", "pompe", "balancier", "forage", "énergie", "extraction"],
  pro: false,
  parts: [
    { kind: "box", at: [-2, 0, 0], size: [66, 16, 3], r: 1.5 },
    { kind: "box", at: [2, 3, 3], size: [12, 10, 8], r: 1.5 },
    { kind: "cyl", axis: "y", at: [8, 1, 15], radius: 7, h: 2, inset: 0.8 },
    { kind: "line", points: [[8, 2, 15], [10, 2, 42]], ends: [null, "tail"] },
    { kind: "extrude", axis: "y", from: 6, to: 10, profile: [[22, 3], [40, 3], [32, 39]], r: 1 },
    { kind: "cyl", at: [58, 8, 0], radius: 4, h: 6, inset: 0.8 },
    { kind: "cyl", at: [58, 8, 6], radius: 1.8, h: 3, inset: 0.5 },
    { kind: "line", points: [[58, 8, 32], [58, 8, 9]], ends: ["head", null], strong: true },
    { kind: "box", at: [4, 6, 41], size: [28, 4, 4], r: 1, group: "tail" },
    { kind: "box", at: [32, 6, 41], size: [22, 4, 4], r: 1, group: "head" },
    { kind: "extrude", axis: "y", from: 4.5, to: 11.5, profile: head, r: 1.5, group: "head", tone: "accent" },
    { kind: "box", at: [28.5, 5, 38], size: [7, 6, 6], r: 1.5 },
    { kind: "cyl", axis: "y", at: [8, 17, 15], radius: 7, h: 2, inset: 0.8 },
    { kind: "line", points: [[8, 18, 15], [10, 18, 42]], ends: [null, "tail"] },
  ],
  groups: { head: { move: [0, 0, -8] }, tail: { move: [0, 0, 8] } },
  mark: "head",
  spread: 1,
};

export default figure;
