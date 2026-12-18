import type { Figure, Part, Vec3 } from "../types";

/** A wave of cool air leaving the unit. */
const breeze = (y: number, z: number): Part => ({
  kind: "line",
  points: Array.from({ length: 9 }, (_, k): Vec3 => [16 + k * 3, y + Math.sin(k * 1.1) * 2.4, z - k * 1.6]),
  strong: true,
  group: "air",
});

const figure: Figure = {
  slug: "maison-air-conditioner",
  title: "Climatiseur",
  description: "Un climatiseur mural et sa télécommande : le volet s'abaisse, l'air frais avance, la télécommande se lève.",
  category: "maison",
  tags: ["climatiseur", "climatisation", "clim", "fraîcheur", "chaleur", "mural", "confort"],
  pro: false,
  parts: [
    { kind: "box", at: [-5, -6, 0], size: [5, 84, 66], r: 1.5 },
    { kind: "box", at: [0, 8, 44], size: [14, 56, 15], r: 5 },
    { kind: "line", points: [[14, 12, 55], [14, 60, 55]] },
    { kind: "dots", points: [[14, 56, 52]], level: "on", size: 1.3 },
    { kind: "box", at: [11, 10, 42], size: [4, 52, 2], r: 1, inset: 0.4, group: "flap" },
    breeze(18, 40),
    breeze(36, 40),
    breeze(54, 40),
    { kind: "box", at: [26, 30, 0], size: [22, 22, 18], r: 2 },
    { kind: "box", at: [33, 38, 18], size: [5, 10, 1.8], r: 1, inset: 0.3, group: "remote", tone: "accent" },
  ],
  groups: { flap: { move: [3, 0, -3] }, air: { move: [8, 0, -4] }, remote: { move: [0, 0, 6] } },
  mark: "remote",
};

export default figure;
