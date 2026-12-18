import type { Figure, Part } from "../types";

// A pendant bulb on its flex over a switch plate; a second bulb lies on the floor, spare.
const figure: Figure = {
  slug: "energie-light-bulb",
  title: "Ampoule",
  description: "Une ampoule suspendue à son fil et son interrupteur : l'ampoule s'allume et descend, l'interrupteur bascule.",
  category: "energie",
  tags: ["ampoule", "lumière", "éclairage", "électricité", "led", "énergie", "idée"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -24, -2], size: [50, 50, 2], r: 4 },
    { kind: "box", at: [-24, -24, 0], size: [3, 50, 50], r: 1 },
    { kind: "panel", face: "x", at: -21, rect: [10, 20, 18, 30], r: 1, plate: true },
    { kind: "box", at: [-21, 12.5, 23], size: [2, 3, 4], r: 0.8, inset: 0.2, group: "switch" },
    { kind: "line", points: [[0, 0, 74], [0, 0, 52]], ends: [null, "bulb"] },
    { kind: "cyl", at: [0, 0, 46], radius: 3, h: 6, inset: 0.4, group: "bulb" },
    { kind: "cyl", at: [0, 0, 28], radius: 4, top: 3, h: 18, rings: [[6, 9], [11, 8]], inset: 0.6, group: "bulb", tone: "accent" },
    { kind: "line", points: [[-2, 0, 38], [-1, 0, 34], [1, 0, 36], [2, 0, 34]], group: "bulb" },
    ...[[0, 1], [1, 0], [0.7, 0.7]].map(([dx, dy]): Part => ({ kind: "line", points: [[dx * 14, dy * 14, 36], [dx * 19, dy * 19, 36]], strong: true, group: "rays" })),
  ],
  groups: { bulb: { move: [0, 0, -4] }, switch: { move: [0, 0, -2] }, rays: { move: [0, 0, -4] } },
  mark: "bulb",
};

export default figure;
