import type { Figure, Part } from "../types";

// A tower server with its side panel off: board, processor cooler and memory inside.
const figure: Figure = {
  slug: "server-tower",
  title: "Serveur tour ouvert",
  description: "Un serveur tour ouvert sur le côté : le ventirad et la mémoire se soulèvent, le disque sort en façade.",
  category: "donnees",
  tags: ["serveur", "tour", "ordinateur", "composants", "matériel", "montage"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [48, 24, 54], r: 2.5 },
    { kind: "panel", face: "y", at: 24, rect: [3, 3, 45, 51], r: 1.5, plate: true },
    { kind: "panel", face: "y", at: 24, rect: [5, 18, 36, 49], r: 1 },
    { kind: "box", at: [6, 21, 4], size: [16, 3, 8], r: 1, inset: 0.4 },
    { kind: "box", at: [26, 21, 4], size: [16, 3, 8], r: 1, inset: 0.4 },
    ...[0, 1, 2].map((k): Part => ({ kind: "box", at: [26 + k * 3, 20, 26], size: [1.6, 4, 18], r: 0.5, inset: 0.3, group: "ram" })),
    { kind: "box", at: [10, 16, 30], size: [12, 8, 12], r: 1.2, group: "cooler", tone: "accent" },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "line", points: [[10.5, 24, 32 + k * 2.6], [21.5, 24, 32 + k * 2.6]], group: "cooler" })),
    { kind: "panel", face: "x", at: 48, rect: [4, 44, 20, 50], r: 1 },
    { kind: "dots", points: [[48, 6, 40], [48, 9, 40]], level: "on", size: 1 },
    { kind: "box", at: [45, 6, 6], size: [5, 12, 5], r: 1, inset: 0.5, group: "drive" },
    { kind: "dots", points: [[50, 8, 8.5]], level: "m", size: 0.8, group: "drive" },
  ],
  groups: { drive: { move: [12, 0, 0] }, cooler: { move: [0, 8, 0] }, ram: { move: [0, 0, 8] } },
  mark: "cooler",
};

export default figure;
