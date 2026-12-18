import type { Figure } from "../types";

// A ridge tent pitched on the grass, its door flap, guy lines and a lantern by the entrance.
const figure: Figure = {
  slug: "nature-tent",
  title: "Tente de camping",
  description: "Une tente canadienne et sa lanterne : le rabat de la porte s'ouvre, la lanterne s'allume et se lève.",
  category: "nature",
  tags: ["tente", "camping", "bivouac", "randonnée", "plein air", "nature", "vacances"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -24, -2], size: [76, 60, 2], r: 4 },
    { kind: "line", points: [[-26, 6, 0], [-14, 6, 26]] },
    { kind: "extrude", axis: "x", from: -14, to: 24, profile: [[-12, 0], [24, 0], [6, 30]], r: 1, ridges: [2], tone: "accent" },
    { kind: "panel", face: "x", at: 24.2, rect: [0, 0, 12, 18], r: 0.6, plate: true },
    { kind: "extrude", axis: "x", from: 24, to: 25, profile: [[6, 0], [12, 0], [6, 28]], r: 0.4, group: "flap" },
    { kind: "line", points: [[24, 6, 30], [36, 6, 0]] },
    { kind: "cyl", at: [36, 22, 0], radius: 3, h: 2, inset: 0.3, group: "lantern" },
    { kind: "cyl", at: [36, 22, 2], radius: 2.4, h: 6, inset: 0.3, group: "lantern" },
    { kind: "dots", points: [[38.4, 22, 5]], level: "on", size: 1.4, group: "lantern" },
    { kind: "cyl", at: [36, 22, 8], radius: 3, top: 1, h: 2.4, inset: 0.3, group: "lantern" },
  ],
  groups: { flap: { move: [2, 8, 0] }, lantern: { move: [0, 0, 5] } },
  mark: "flap",
};

export default figure;
