import type { Figure, Part } from "../types";

// A petrol generator in its tubular frame: engine block, fuel tank on top, sockets panel, exhaust.
const rail = (y: number): Part => ({ kind: "line", points: [[0, y, 0], [0, y, 26], [40, y, 26], [40, y, 0]], strong: true });

const figure: Figure = {
  slug: "energie-generator",
  title: "Groupe électrogène",
  description: "Un groupe électrogène dans son cadre, réservoir, moteur et prises : le bouchon du réservoir se dévisse, le pot fume.",
  category: "energie",
  tags: ["groupe électrogène", "générateur", "délestage", "carburant", "électricité", "énergie", "coupure"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -8, -2], size: [52, 38, 2], r: 3 },
    rail(0),
    { kind: "box", at: [4, 2, 2], size: [20, 18, 16], r: 3 },
    { kind: "cyl", axis: "y", at: [14, 20, 10], radius: 5, h: 2, inset: 0.6 },
    { kind: "box", at: [26, 3, 2], size: [12, 16, 14], r: 2 },
    { kind: "panel", face: "x", at: 38, rect: [6, 5, 16, 13], r: 1, plate: true },
    { kind: "dots", points: [[38.1, 9, 9], [38.1, 13, 9]], size: 1.2 },
    { kind: "box", at: [6, 3, 18], size: [30, 16, 8], r: 4, tone: "accent" },
    { kind: "cyl", at: [12, 11, 26], radius: 2.4, h: 2.4, inset: 0.3, group: "cap" },
    { kind: "cyl", axis: "x", at: [-2, 6, 6], radius: 2.4, h: 6, inset: 0.4 },
    { kind: "sphere", at: [-6, 4, 12], radius: 3, group: "smoke" },
    { kind: "sphere", at: [-9, 2, 18], radius: 4, group: "smoke" },
    rail(22),
  ],
  groups: { cap: { move: [0, 0, 5] }, smoke: { move: [-2, -2, 6] } },
  mark: "cap",
};

export default figure;
