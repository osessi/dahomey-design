import type { Figure, Part } from "../types";

// A small network storage box: four drive bays side by side on its front face.
const bays = [0, 1, 2, 3].map((i) => ({ id: `d${i}`, y: 4 + i * 9 }));

const figure: Figure = {
  slug: "nas-storage",
  title: "Serveur de stockage NAS",
  description: "Un serveur de stockage en réseau à quatre baies : le disque sous le pointeur glisse hors de sa baie.",
  category: "donnees",
  tags: ["nas", "stockage", "disques", "réseau", "sauvegarde", "raid"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [36, 48, 34], r: 3 },
    { kind: "panel", face: "x", at: 36, rect: [2.5, 3, 45.5, 31], r: 2, plate: true },
    ...bays.flatMap((b, i): Part[] => [
      { kind: "box", at: [33, b.y, 6], size: [4, 7.5, 22], r: 1, inset: 0.5, group: b.id, tone: i === 1 ? "accent" : "base" },
      { kind: "line", points: [[37, b.y + 3.75, 10], [37, b.y + 3.75, 24]], group: b.id },
      { kind: "dots", points: [[37, b.y + 3.75, 26]], level: i === 1 ? "on" : "m", size: 0.9, group: b.id },
    ]),
    { kind: "dots", points: [[36, 44, 4]], level: "on", size: 1.1 },
    { kind: "cyl", axis: "x", at: [36, 41, 4], radius: 1.8, h: 0.8, inset: 0.3 },
  ],
  groups: Object.fromEntries(bays.map((b) => [b.id, { move: [16, 0, 0] }])),
  mark: "d1",
  spread: 0.12,
};

export default figure;
