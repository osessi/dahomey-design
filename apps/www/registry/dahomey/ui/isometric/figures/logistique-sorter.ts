import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.3, h: 8, inset: 0.4 });

const figure: Figure = {
  slug: "logistique-sorter",
  title: "Trieuse de colis",
  description: "Une trieuse à deux voies : le poussoir dévie un colis vers la bretelle, les autres avancent sur le tapis.",
  category: "logistique",
  tags: ["tri", "trieuse", "convoyeur", "colis", "hub", "entrepôt", "automatisation"],
  pro: false,
  parts: [
    leg(3, 3),
    leg(84, 3),
    { kind: "box", at: [40, -9, 8], size: [14, 7, 9], r: 1 },
    { kind: "box", at: [42, -5, 11], size: [10, 6, 5], r: 1, group: "pusher", tone: "accent" },
    { kind: "box", at: [0, 0, 8], size: [88, 16, 4], r: 2 },
    ...[8, 16, 24, 32, 60, 68, 76, 84].map((x): Part => ({ kind: "line", points: [[x, 1.5, 12], [x, 14.5, 12]] })),
    leg(3, 13),
    leg(84, 13),
    { kind: "slab", points: [[40, 16], [56, 16], [72, 50], [56, 50]], z: 8, h: 4, r: 1 },
    ...[24, 32, 40].map((y): Part => ({ kind: "line", points: [[44 + (y - 16) * 0.47, y, 12], [58 + (y - 16) * 0.47, y, 12]] })),
    leg(61, 47),
    leg(70, 47),
    { kind: "box", at: [4, 3, 12], size: [12, 10, 9], r: 1, group: "a" },
    { kind: "box", at: [24, 2, 12], size: [12, 12, 12], r: 1, group: "b" },
    { kind: "box", at: [66, 3, 12], size: [14, 10, 8], r: 1, group: "c" },
    { kind: "box", at: [52, 26, 12], size: [11, 11, 10], r: 1, group: "d" },
  ],
  groups: { pusher: { move: [0, 8, 0] }, a: { move: [12, 0, 0] }, b: { move: [12, 0, 0] }, c: { move: [10, 0, 0] }, d: { move: [5, 11, 0] } },
  mark: "pusher",
  spread: 0.4,
};

export default figure;
