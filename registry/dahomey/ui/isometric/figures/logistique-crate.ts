import type { Figure, Part } from "../types";

// A slatted wooden crate on a pallet, open, two parcels bedded inside; its lid leans on the back.
const X = 66;
const Y = 50;
const Z0 = 10;
const H = 34;
const slats = (face: "x" | "y", at: number, len: number): Part[] =>
  [0, 1, 2].map((k): Part => ({ kind: "panel", face, at, rect: [3, Z0 + 2 + k * 11, len - 3, Z0 + 11 + k * 11], r: 1 }));

const figure: Figure = {
  slug: "logistique-crate",
  title: "Caisse en bois",
  description: "Une caisse à claire-voie sur sa palette, deux colis calés dedans : le colis se soulève, le couvercle aussi.",
  category: "logistique",
  tags: ["caisse", "bois", "palette", "emballage", "fret", "expédition", "export"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "x", from: 2, to: X - 2, profile: [[-3, Z0 + H], [0, Z0 + H], [-14, Z0 + H + 36], [-17, Z0 + H + 35]], r: 1, group: "lid" },
    ...[16, 33].map((x): Part => ({ kind: "box", at: [x, -15, Z0 + H + 12], size: [3, 3, 3], r: 0.5, group: "lid" })),
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "box", at: [-4, -4 + k * 14, 7], size: [X + 8, 6, 2], r: 0.8, inset: 0.4 })),
    ...[0, 1, 2].flatMap((i) => [0, 1, 2].map((j): Part => ({ kind: "box", at: [-2 + i * (X / 2 - 2), -2 + j * (Y / 2 - 2), 2], size: [8, 8, 5], r: 0.8, inset: 0.4 }))),
    ...[0, 1, 2].map((k): Part => ({ kind: "box", at: [-4 + k * ((X + 2) / 2), -4, 0], size: [6, Y + 8, 2], r: 0.8, inset: 0.4 })),
    { kind: "box", at: [0, 0, Z0], size: [X, Y, H], r: 1.5 },
    ...slats("x", X, Y),
    ...slats("y", Y, X),
    { kind: "line", points: [[X, 4, Z0 + 4], [X, Y - 4, Z0 + H - 4]] },
    { kind: "line", points: [[4, Y, Z0 + H - 4], [X - 4, Y, Z0 + 4]] },
    { kind: "line", points: [[X - 14, Y, Z0 + 14], [X - 14, Y, Z0 + 24], [X - 17, Y, Z0 + 20], [X - 11, Y, Z0 + 20], [X - 14, Y, Z0 + 24]], strong: true },
    { kind: "panel", face: "z", at: Z0 + H, rect: [3, 3, X - 3, Y - 3], r: 1, plate: true },
    { kind: "line", points: [[8, 8, Z0 + H + 0.1], [14, 12, Z0 + H + 0.1], [10, 18, Z0 + H + 0.1]] },
    { kind: "line", points: [[54, 40, Z0 + H + 0.1], [58, 34, Z0 + H + 0.1], [52, 30, Z0 + H + 0.1]] },
    { kind: "box", at: [10, 8, Z0 + H], size: [22, 18, 10], r: 1.5, group: "goods" },
    { kind: "line", points: [[10, 17, Z0 + H + 10], [32, 17, Z0 + H + 10], [32, 17, Z0 + H]], group: "goods" },
    { kind: "box", at: [34, 22, Z0 + H], size: [24, 20, 14], r: 1.5, group: "goods2", tone: "accent" },
    { kind: "line", points: [[46, 22, Z0 + H + 14], [46, 42, Z0 + H + 14], [46, 42, Z0 + H]], group: "goods2" },
  ],
  groups: { goods2: { move: [0, 0, 14] }, goods: { move: [0, 0, 10] }, lid: { move: [0, -4, 8] } },
  mark: "goods2",
};

export default figure;
