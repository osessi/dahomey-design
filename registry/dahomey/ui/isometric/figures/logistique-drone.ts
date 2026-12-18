import type { Figure, Part } from "../types";

const rotor = (x: number, y: number): Part[] => [
  { kind: "line", points: [[x * 0.3, y * 0.3, 23], [x, y, 23]], group: "drone", strong: true },
  { kind: "cyl", at: [x, y, 21], radius: 2, h: 3.5, inset: 0.5, group: "drone" },
  { kind: "cyl", at: [x, y, 24.5], radius: 8, h: 0.6, inset: 0.3, group: "drone" },
];
const tether = (x: number, y: number): Part => ({ kind: "line", points: [[x, y, 20], [x, y, 14]], ends: ["drone", "parcel"] });

const figure: Figure = {
  slug: "logistique-drone",
  title: "Drone de livraison",
  description: "Un drone qui porte un colis au bout de ses câbles : le drone s'élève ou le colis descend vers le sol.",
  category: "logistique",
  tags: ["drone", "livraison", "colis", "aérien", "dernier kilomètre", "innovation"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -1], radius: 16, h: 1, inset: 1.5 },
    { kind: "panel", face: "z", at: 0, rect: [-7, -7, 7, 7], r: 7 },
    ...rotor(-22, 0),
    ...rotor(0, -22),
    { kind: "box", at: [-8, -8, 19], size: [16, 16, 6], r: 5, group: "drone" },
    { kind: "dots", points: [[8, 0, 22]], level: "on", group: "drone" },
    tether(-4, -4),
    tether(4, -4),
    tether(-4, 4),
    { kind: "box", at: [-6, -6, 5], size: [12, 12, 9], r: 1, group: "parcel", tone: "accent" },
    { kind: "line", points: [[0, -6, 14], [0, 6, 14], [0, 6, 5]], group: "parcel" },
    tether(4, 4),
    ...rotor(22, 0),
    ...rotor(0, 22),
  ],
  groups: { drone: { move: [0, 0, 8] }, parcel: { move: [0, 0, -5] } },
  mark: "parcel",
};

export default figure;
