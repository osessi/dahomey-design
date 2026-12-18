import type { Figure, Part } from "../types";

// A router with three antennas along its back edge; its ports on the front face.
const antennas = [8, 23, 38].map((y, i) => ({ id: `a${i}`, y }));

const figure: Figure = {
  slug: "network-router",
  title: "Routeur Wi-Fi",
  description: "Un routeur et ses trois antennes : l'antenne sous le pointeur se déploie vers le haut.",
  category: "donnees",
  tags: ["routeur", "wifi", "antenne", "réseau", "box", "connexion"],
  pro: false,
  parts: [
    ...antennas.map((a, i): Part => ({ kind: "cyl", at: [4, a.y, 6], radius: 1.8, top: 1.4, h: 34, inset: 0.4, group: a.id, tone: i === 1 ? "accent" : "base" })),
    ...antennas.map((a): Part => ({ kind: "cyl", at: [4, a.y, 6], radius: 2.8, h: 4, inset: 0.5, group: a.id })),
    { kind: "box", at: [0, 0, 0], size: [36, 46, 8], r: 3 },
    { kind: "panel", face: "z", at: 8, rect: [14, 6, 32, 40], r: 2 },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "panel", face: "x", at: 36, rect: [6 + k * 8, 2, 11.5 + k * 8, 5.5], r: 0.6 })),
    { kind: "dots", points: [0, 1, 2, 3].map((k) => [36, 8.75 + k * 8, 6.6] as [number, number, number]), level: "on", size: 0.8 },
    { kind: "dots", points: [[36, 3, 4]], level: "m", size: 1 },
  ],
  groups: Object.fromEntries(antennas.map((a) => [a.id, { move: [0, 0, 10] }])),
  mark: "a1",
  spread: 0.25,
};

export default figure;
